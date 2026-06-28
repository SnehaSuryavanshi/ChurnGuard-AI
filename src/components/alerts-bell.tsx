import { useState } from "react";
import { Bell, BellOff, Trash2, AlertTriangle } from "lucide-react";
import { useAlerts } from "@/lib/alerts-store";
import { cn } from "@/lib/utils";

export function AlertsBell() {
  const { alerts, unread, threshold, enabled, setThreshold, setEnabled, markAllRead, clear } =
    useAlerts();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => {
          setOpen((o) => !o);
          if (!open && unread) markAllRead();
        }}
        className="relative grid h-9 w-9 place-items-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
        aria-label="Open alerts"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-semibold text-white ring-2 ring-background">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
        {enabled && (
          <span className="absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-border bg-card shadow-2xl animate-fade-in">
            <div className="border-b border-border/60 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Real-time Alerts</h3>
                  <p className="text-xs text-muted-foreground">
                    {enabled ? "Streaming live · simulated feed" : "Paused"}
                  </p>
                </div>
                <button
                  onClick={() => setEnabled(!enabled)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium",
                    enabled
                      ? "border-success/30 bg-success/10 text-success"
                      : "border-border text-muted-foreground",
                  )}
                >
                  {enabled ? <Bell className="h-3 w-3" /> : <BellOff className="h-3 w-3" />}
                  {enabled ? "Live" : "Off"}
                </button>
              </div>

              <div className="mt-3">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-medium text-muted-foreground">Threshold</label>
                  <span className="font-mono text-foreground">{(threshold * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={95}
                  step={5}
                  value={Math.round(threshold * 100)}
                  onChange={(e) => setThreshold(Number(e.target.value) / 100)}
                  className="mt-1.5 w-full accent-primary"
                />
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {alerts.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-muted-foreground">
                  No alerts yet. We'll notify you when a customer crosses{" "}
                  {(threshold * 100).toFixed(0)}%.
                </div>
              ) : (
                alerts.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-start gap-3 border-b border-border/40 px-4 py-3 last:border-0 hover:bg-muted/40"
                  >
                    <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-danger/10 text-danger">
                      <AlertTriangle className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-foreground">{a.customerId}</span>
                        <span className="text-[10px] text-muted-foreground">
                          {timeAgo(a.createdAt)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Crossed {(a.threshold * 100).toFixed(0)}% ·{" "}
                        <span className="text-danger font-medium">
                          {(a.prevProb * 100).toFixed(0)}% → {(a.newProb * 100).toFixed(0)}%
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {a.contract} · ${a.monthlyCharges}/mo
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {alerts.length > 0 && (
              <div className="flex items-center justify-between border-t border-border/60 px-4 py-2">
                <span className="text-[11px] text-muted-foreground">
                  {alerts.length} total · {alerts.filter((a) => !a.read).length} unread
                </span>
                <button
                  onClick={clear}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-danger"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear all
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function timeAgo(ts: number) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}
