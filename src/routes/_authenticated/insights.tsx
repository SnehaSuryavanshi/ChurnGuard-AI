import { createFileRoute } from "@tanstack/react-router";
import { TrendingDown, Crown, Gem, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, RiskBadge, SectionTitle, StatCard } from "@/components/cg-ui";
import { customers, riskLevel } from "@/lib/churn-data";

export const Route = createFileRoute("/_authenticated/insights")({
  head: () => ({
    meta: [
      { title: "Insights — ChurnGuard AI" },
      { name: "description", content: "Business insights: churn drivers, loyalty leaders, and revenue risk." },
    ],
  }),
  component: InsightsPage,
});

function InsightsPage() {
  const churners = customers.filter((c) => c.churned);
  const churnerCount = churners.length || 1;
  const share = (pred: (c: typeof customers[number]) => boolean) =>
    +((churners.filter(pred).length / churnerCount) * 100).toFixed(1);

  const drivers = [
    { name: "Month-to-month contract", share: share((c) => c.contract === "Month-to-month") },
    { name: "No partner", share: share((c) => !c.partner) },
    { name: "Electronic check payment", share: share((c) => c.payment === "Electronic check") },
    { name: "Tenure < 12 months", share: share((c) => c.tenure < 12) },
    { name: "Fiber optic internet", share: share((c) => c.internet === "Fiber optic") },
    { name: "Monthly charges > $80", share: share((c) => c.monthlyCharges > 80) },
  ].sort((a, b) => b.share - a.share);

  const topDriverShare = drivers[0]?.share ?? 0;

  const loyal = [...customers].sort((a, b) => a.churnProb - b.churnProb || b.tenure - a.tenure).slice(0, 5);
  const highValueRisk = [...customers]
    .filter((c) => c.churnProb > 0.6 && c.monthlyCharges > 75)
    .sort((a, b) => b.monthlyCharges - a.monthlyCharges)
    .slice(0, 5);

  const revenueAtRisk = highValueRisk.reduce((s, c) => s + c.monthlyCharges * 12, 0);

  return (
    <AppShell title="Business Insights" subtitle="What the data is telling your retention team this week">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Top driver share" value={`${topDriverShare}%`} hint="Of all churners" tone="danger" icon={<AlertTriangle className="h-5 w-5" />} />
        <StatCard label="Loyal cohort" value={`${customers.filter((c) => c.churnProb < 0.15).length}`} hint="Risk < 15%" tone="success" icon={<Crown className="h-5 w-5" />} />
        <StatCard label="High-value at risk" value={`${highValueRisk.length}`} hint="ARPU > $75 · risk > 60%" tone="warning" icon={<Gem className="h-5 w-5" />} />
        <StatCard label="ARR at risk" value={`$${Math.round(revenueAtRisk / 1000)}k`} hint="From top 5 alone" tone="danger" icon={<TrendingDown className="h-5 w-5" />} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Top churn drivers" description="Population-level attribution" />
          <ul className="space-y-3">
            {drivers.map((d) => (
              <li key={d.name}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="truncate">{d.name}</span>
                  <span className="tabular-nums text-muted-foreground">{d.share}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-gradient-to-r from-primary to-chart-5" style={{ width: `${d.share}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <SectionTitle title="Most loyal customers" description="Lowest predicted churn, longest tenure" />
          <ul className="divide-y divide-border/40">
            {loyal.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-muted-foreground">{c.id}</p>
                  <p className="text-sm">{c.contract} · {c.tenure} mo tenure</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium tabular-nums text-success">{(c.churnProb * 100).toFixed(0)}%</span>
                  <RiskBadge level={riskLevel(c.churnProb).label} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-4">
        <SectionTitle title="High-value customers at risk" description="Prioritize these for white-glove retention outreach" />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="py-2.5 pr-4 font-medium">Customer</th>
                <th className="py-2.5 pr-4 font-medium">Contract</th>
                <th className="py-2.5 pr-4 font-medium">Monthly</th>
                <th className="py-2.5 pr-4 font-medium">Annual at risk</th>
                <th className="py-2.5 font-medium">Risk</th>
              </tr>
            </thead>
            <tbody>
              {highValueRisk.map((c) => (
                <tr key={c.id} className="border-b border-border/40">
                  <td className="py-3 pr-4 font-mono text-xs">{c.id}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{c.contract}</td>
                  <td className="py-3 pr-4 tabular-nums">${c.monthlyCharges.toFixed(2)}</td>
                  <td className="py-3 pr-4 tabular-nums font-medium">${(c.monthlyCharges * 12).toFixed(0)}</td>
                  <td className="py-3"><RiskBadge level={riskLevel(c.churnProb).label} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </AppShell>
  );
}
