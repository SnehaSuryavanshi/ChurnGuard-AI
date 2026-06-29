import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Download, Search, ArrowUpDown } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, RiskBadge } from "@/components/cg-ui";
import { customers, riskLevel, type Contract } from "@/lib/churn-data";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/customers")({
  head: () => ({
    meta: [
      { title: "Customer Risk Explorer — ChurnGuard AI" },
      { name: "description", content: "Search, sort, and filter customers by churn risk. Export to CSV." },
    ],
  }),
  component: CustomersPage,
});

type SortKey = "id" | "churnProb" | "monthlyCharges" | "contract";

function CustomersPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [risk, setRisk] = useState<"all" | "Low" | "Medium" | "High">("all");
  const [contract, setContract] = useState<"all" | Contract>("all");
  const [sortKey, setSortKey] = useState<SortKey>("churnProb");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const rows = useMemo(() => {
    let r = customers.filter((c) => c.id.toLowerCase().includes(q.toLowerCase()));
    if (risk !== "all") r = r.filter((c) => riskLevel(c.churnProb).label === risk);
    if (contract !== "all") r = r.filter((c) => c.contract === contract);
    r = [...r].sort((a, b) => {
      const av = a[sortKey] as number | string;
      const bv = b[sortKey] as number | string;
      const dir = sortDir === "asc" ? 1 : -1;
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av).localeCompare(String(bv)) * dir;
    });
    return r;
  }, [q, risk, contract, sortKey, sortDir]);

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setSortDir("desc");
    }
  };

  const exportCsv = () => {
    const header = ["Customer ID", "Churn Probability", "Risk Level", "Monthly Charges", "Contract"];
    const lines = rows.map((c) => [
      c.id,
      c.churnProb,
      riskLevel(c.churnProb).label,
      c.monthlyCharges,
      c.contract,
    ].join(","));
    const csv = [header.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "churnguard-customers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      title="Risk Explorer"
      subtitle={`${rows.length.toLocaleString()} of ${customers.length.toLocaleString()} customers`}
      actions={
        <Button onClick={exportCsv} size="sm" className="gap-2">
          <Download className="h-4 w-4" /> <span className="hidden sm:inline">Export CSV</span>
        </Button>
      }
    >
      <Card className="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search customer ID…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={risk} onValueChange={(v) => setRisk(v as typeof risk)}>
            <SelectTrigger className="sm:w-44"><SelectValue placeholder="Risk" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All risk levels</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="High">High</SelectItem>
            </SelectContent>
          </Select>
          <Select value={contract} onValueChange={(v) => setContract(v as typeof contract)}>
            <SelectTrigger className="sm:w-48"><SelectValue placeholder="Contract" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All contracts</SelectItem>
              <SelectItem value="Month-to-month">Month-to-month</SelectItem>
              <SelectItem value="One year">One year</SelectItem>
              <SelectItem value="Two year">Two year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      <Card className="mt-4 overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-border/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <Th label="Customer ID" k="id" sortKey={sortKey} sortDir={sortDir} onClick={toggleSort} />
                <Th label="Churn Prob." k="churnProb" sortKey={sortKey} sortDir={sortDir} onClick={toggleSort} />
                <th className="px-4 py-3 font-medium">Risk</th>
                <Th label="Monthly $" k="monthlyCharges" sortKey={sortKey} sortDir={sortDir} onClick={toggleSort} />
                <Th label="Contract" k="contract" sortKey={sortKey} sortDir={sortDir} onClick={toggleSort} />
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 100).map((c) => {
                const r = riskLevel(c.churnProb);
                return (
                  <tr
                    key={c.id}
                    onClick={() => navigate({ to: "/customers/$id", params: { id: c.id } })}
                    className="cursor-pointer border-b border-border/40 transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3 font-mono text-xs">{c.id}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="w-10 tabular-nums">{(c.churnProb * 100).toFixed(0)}%</span>
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${c.churnProb * 100}%`,
                              background: r.tone === "danger" ? "var(--danger)" : r.tone === "warning" ? "var(--warning)" : "var(--success)",
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><RiskBadge level={r.label} /></td>
                    <td className="px-4 py-3 tabular-nums">${c.monthlyCharges.toFixed(2)}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.contract}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rows.length > 100 && (
          <div className="border-t border-border/60 bg-background/40 px-4 py-2 text-center text-xs text-muted-foreground">
            Showing top 100 of {rows.length} — refine filters to narrow.
          </div>
        )}
      </Card>
    </AppShell>
  );
}

function Th({ label, k, sortKey, sortDir, onClick }: {
  label: string; k: SortKey; sortKey: SortKey; sortDir: "asc" | "desc"; onClick: (k: SortKey) => void;
}) {
  const active = sortKey === k;
  return (
    <th className="px-4 py-3 font-medium">
      <button
        onClick={() => onClick(k)}
        className={cn("inline-flex items-center gap-1 hover:text-foreground transition-colors", active && "text-foreground")}
      >
        {label}
        <ArrowUpDown className={cn("h-3 w-3", active ? "opacity-100" : "opacity-40")} />
        {active && <span className="text-[10px]">{sortDir === "asc" ? "↑" : "↓"}</span>}
      </button>
    </th>
  );
}
