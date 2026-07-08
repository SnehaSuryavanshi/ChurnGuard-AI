import { createFileRoute } from "@tanstack/react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Users, TrendingDown, ShieldCheck, AlertTriangle, DollarSign, ArrowUpRight } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, SectionTitle, StatCard } from "@/components/cg-ui";
import { customers, metrics, DATASET_NAME, DATASET_SIZE } from "@/lib/churn-data";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "Dashboard — ChurnGuard AI" },
      { name: "description", content: "At-a-glance churn metrics and distributions for your telecom customer base." },
    ],
  }),
  component: DashboardPage,
});

const CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

const tooltipStyle = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  fontSize: 12,
  color: "var(--foreground)",
} as const;

function DashboardPage() {
  // Distributions — use actual churn labels from the dataset
  const churnDist = [
    { name: "Retained", value: customers.filter((c) => !c.churned).length },
    { name: "Churned", value: customers.filter((c) => c.churned).length },
  ];

  const byContract = ["Month-to-month", "One year", "Two year"].map((c) => {
    const subset = customers.filter((x) => x.contract === c);
    return {
      name: c,
      churn: subset.filter((x) => x.churned).length,
      retained: subset.filter((x) => !x.churned).length,
    };
  });

  const byInternet = ["DSL", "Fiber optic", "No"].map((i) => {
    const subset = customers.filter((x) => x.internet === i);
    return {
      name: i,
      rate: +((subset.filter((x) => x.churned).length / Math.max(subset.length, 1)) * 100).toFixed(1),
    };
  });

  const scatter = customers.map((c) => ({
    x: c.monthlyCharges,
    y: +(c.churnProb * 100).toFixed(1),
    churned: c.churned,
  }));

  return (
    <AppShell
      title="Dashboard"
      subtitle={`${DATASET_NAME} · ${DATASET_SIZE.toLocaleString()} records loaded`}
      actions={
        <div className="hidden items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
          Dataset attached
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total Customers" value={metrics.total.toLocaleString()} hint="Active accounts" icon={<Users className="h-5 w-5" />} />
        <StatCard label="Churn Rate" value={`${(metrics.churnRate * 100).toFixed(1)}%`} hint="Last 30 days" tone="danger" icon={<TrendingDown className="h-5 w-5" />} />
        <StatCard label="Retention Rate" value={`${(metrics.retentionRate * 100).toFixed(1)}%`} hint="Industry benchmark 73%" tone="success" icon={<ShieldCheck className="h-5 w-5" />} />
        <StatCard label="High Risk" value={metrics.high.toLocaleString()} hint="Score > 70%" tone="warning" icon={<AlertTriangle className="h-5 w-5" />} />
        <StatCard label="Revenue at Risk" value={`$${Math.round(metrics.revenueAtRisk / 1000)}k`} hint="Annualized" tone="danger" icon={<DollarSign className="h-5 w-5" />} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <SectionTitle title="Churn Distribution" description="Retained vs. churned" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={churnDist} dataKey="value" nameKey="name" innerRadius={65} outerRadius={100} paddingAngle={3} stroke="none">
                  <Cell fill="#6366f1" />
                  <Cell fill="#e2e8f0" />
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12, color: "var(--muted-foreground)" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-3">
          <SectionTitle title="Churn by Contract Type" description="Stacked counts per contract" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byContract} barCategoryGap="20%">
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
                <Legend wrapperStyle={{ fontSize: 12, color: "var(--muted-foreground)" }} />
                <Bar dataKey="retained" stackId="a" fill="#6366f1" maxBarSize={90} radius={[0, 0, 0, 0]} />
                <Bar dataKey="churn" stackId="a" fill="#e2e8f0" maxBarSize={90} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>


      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Churn Rate by Internet Service" description="Percent of subscribers lost" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byInternet} layout="vertical">
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} unit="%" />
                <YAxis dataKey="name" type="category" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={80} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
                <Bar dataKey="rate" radius={[0, 6, 6, 0]}>
                  {byInternet.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <SectionTitle title="Monthly Charges vs Churn Probability" description="Each dot is one customer" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis type="number" dataKey="x" name="Monthly $" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis type="number" dataKey="y" name="Churn %" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ strokeDasharray: "3 3" }} />
                <Scatter data={scatter}>
                  {scatter.map((p, i) => (
                    <Cell key={i} fill={p.churned ? "#e2e8f0" : "#6366f1"} fillOpacity={0.7} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <SectionTitle
          title="Top movers this week"
          description="Customers whose risk score changed the most"
          action={<a className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline" href="/customers">View all <ArrowUpRight className="h-3 w-3" /></a>}
        />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {customers.slice(0, 4).map((c) => (
            <div key={c.id} className="rounded-lg border border-border/60 bg-background/40 p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
                <span className="text-sm font-semibold">{(c.churnProb * 100).toFixed(0)}%</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${c.churnProb * 100}%`,
                    background: c.churnProb > 0.7 ? "var(--danger)" : c.churnProb > 0.3 ? "var(--warning)" : "var(--success)",
                  }}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{c.contract} · ${c.monthlyCharges}/mo</p>
            </div>
          ))}
        </div>
      </Card>
    </AppShell>
  );
}
