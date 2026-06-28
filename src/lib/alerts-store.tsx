// Real-time churn alert system. Simulates a streaming feed by periodically
// re-scoring random customers and flagging those whose probability crosses
// the user-defined threshold. Alerts are kept in memory + localStorage and
// surfaced via a context hook used by the header bell and toasts.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { customers, type Customer } from "@/lib/churn-data";

export interface ChurnAlert {
  id: string;
  customerId: string;
  prevProb: number;
  newProb: number;
  threshold: number;
  monthlyCharges: number;
  contract: Customer["contract"];
  createdAt: number;
  read: boolean;
}

interface AlertsContextValue {
  alerts: ChurnAlert[];
  unread: number;
  threshold: number;
  enabled: boolean;
  setThreshold: (n: number) => void;
  setEnabled: (b: boolean) => void;
  markAllRead: () => void;
  clear: () => void;
}

const AlertsContext = createContext<AlertsContextValue | null>(null);
const STORAGE_KEY = "cg_alerts_v1";
const MAX_ALERTS = 50;

export function AlertsProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<ChurnAlert[]>([]);
  const [threshold, setThreshold] = useState(0.7);
  const [enabled, setEnabled] = useState(true);
  const probsRef = useRef<Map<string, number>>(new Map());

  // Hydrate from localStorage (client only)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.alerts)) setAlerts(parsed.alerts);
        if (typeof parsed.threshold === "number") setThreshold(parsed.threshold);
        if (typeof parsed.enabled === "boolean") setEnabled(parsed.enabled);
      }
    } catch {
      /* ignore */
    }
    // Seed baseline probabilities
    customers.forEach((c) => probsRef.current.set(c.id, c.churnProb));
  }, []);

  // Persist
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ alerts: alerts.slice(0, MAX_ALERTS), threshold, enabled }),
      );
    } catch {
      /* ignore */
    }
  }, [alerts, threshold, enabled]);

  // Simulated real-time feed: every 8s nudge a few customers' scores
  useEffect(() => {
    if (!enabled) return;
    const tick = () => {
      const sample = 6;
      const newlyTriggered: ChurnAlert[] = [];
      for (let i = 0; i < sample; i++) {
        const c = customers[Math.floor(Math.random() * customers.length)];
        const prev = probsRef.current.get(c.id) ?? c.churnProb;
        const delta = (Math.random() - 0.45) * 0.18;
        const next = Math.max(0.02, Math.min(0.99, prev + delta));
        probsRef.current.set(c.id, next);
        if (prev < threshold && next >= threshold) {
          newlyTriggered.push({
            id: `${c.id}-${Date.now()}-${i}`,
            customerId: c.id,
            prevProb: prev,
            newProb: next,
            threshold,
            monthlyCharges: c.monthlyCharges,
            contract: c.contract,
            createdAt: Date.now(),
            read: false,
          });
        }
      }
      if (newlyTriggered.length) {
        setAlerts((prev) => [...newlyTriggered, ...prev].slice(0, MAX_ALERTS));
        newlyTriggered.forEach((a) => {
          toast.error(`Churn risk alert · ${a.customerId}`, {
            description: `Probability crossed ${(a.threshold * 100).toFixed(0)}% → now ${(a.newProb * 100).toFixed(0)}% · $${a.monthlyCharges}/mo · ${a.contract}`,
          });
        });
      }
    };
    const id = setInterval(tick, 8000);
    // Fire one shortly after mount so the system feels alive
    const warm = setTimeout(tick, 1500);
    return () => {
      clearInterval(id);
      clearTimeout(warm);
    };
  }, [enabled, threshold]);

  const markAllRead = useCallback(
    () => setAlerts((prev) => prev.map((a) => ({ ...a, read: true }))),
    [],
  );
  const clear = useCallback(() => setAlerts([]), []);

  const value = useMemo<AlertsContextValue>(
    () => ({
      alerts,
      unread: alerts.filter((a) => !a.read).length,
      threshold,
      enabled,
      setThreshold,
      setEnabled,
      markAllRead,
      clear,
    }),
    [alerts, threshold, enabled, markAllRead, clear],
  );

  return <AlertsContext.Provider value={value}>{children}</AlertsContext.Provider>;
}

export function useAlerts() {
  const ctx = useContext(AlertsContext);
  if (!ctx) throw new Error("useAlerts must be used within AlertsProvider");
  return ctx;
}
