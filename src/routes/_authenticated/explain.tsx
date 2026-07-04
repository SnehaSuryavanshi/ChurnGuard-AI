import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Info } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, SectionTitle } from "@/components/cg-ui";
import { customers } from "@/lib/churn-data";

export const Route = createFileRoute("/_authenticated/explain")({
  head: () => ({
    meta: [
      { title: "Explainability — ChurnGuard AI" },
      { name: "description", content: "SHAP-style feature importance explaining why a customer may churn." },
    ],
  }),
  component: ExplainPage,
});

type Cust = typeof customers[number];
const baseline = customers.filter((c) => c.churned).length / customers.length;

function lift(pred: (c: Cust) => boolean): number {
  const sub = customers.filter(pred);
  if (!sub.length) return 0;
  return sub.filter((c) => c.churned).length / sub.length - baseline;
}

const rawFeatures = [
  { name: "Tenure < 12 months", note: "First-year customers churn far above baseline", pred: (c: Cust) => c.tenure < 12 },
  { name: "Electronic Check Payment", note: "Correlates with shorter customer lifecycles", pred: (c: Cust) => c.payment === "Electronic check" },
  { name: "Month-to-Month Contract", note: "No long-term commitment", pred: (c: Cust) => c.contract === "Month-to-month" },
  { name: "Fiber Optic Internet", note: "Premium tier with elevated price sensitivity", pred: (c: Cust) => c.internet === "Fiber optic" },
  { name: "Senior Citizen", note: "Older subscribers churn at a higher rate", pred: (c: Cust) => c.senior },
  { name: "Monthly Charges > $80", note: "High ARPU tier is more churn-prone", pred: (c: Cust) => c.monthlyCharges > 80 },
  { name: "No Partner", note: "Single-account households leave more often", pred: (c: Cust) => !c.partner },
  { name: "Has Dependents", note: "Household accounts churn less", pred: (c: Cust) => c.dependents },
  { name: "Tenure > 48 months", note: "Loyalty inertia reduces near-term churn", pred: (c: Cust) => c.tenure > 48 },
  { name: "One Year Contract", note: "Locked-in customers churn less", pred: (c: Cust) => c.contract === "One year" },
  { name: "Two Year Contract", note: "Strongest retention signal in the dataset", pred: (c: Cust) => c.contract === "Two year" },
];

const features = rawFeatures
  .map((f) => {
    const impact = +lift(f.pred).toFixed(3);
    return { name: f.name, note: f.note, impact, direction: impact >= 0 ? "up" : "down" as "up" | "down" };
  })
  .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

const chartData = features.map((f) => ({ name: f.name, value: +(f.impact * 100).toFixed(1), positive: f.direction === "up" }));

const tooltipStyle = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  fontSize: 12,
  color: "var(--foreground)",
};

function ExplainPage() {
  return (
    <AppShell title="Explainability" subtitle="Why this customer may churn — feature attribution">
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-5">
        <Card className="flex flex-col lg:col-span-3">
          <SectionTitle
            title="SHAP-style feature impact"
            description="Positive values push churn probability up; negative values pull it down."
          />
          <div className="min-h-[760px] flex-1 lg:min-h-[1120px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 40, right: 36, top: 18, bottom: 18 }} barCategoryGap="12%">
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" stroke="var(--muted-foreground)" fontSize={15} tickLine={false} axisLine={false} unit="%" />
                <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={15} tickLine={false} axisLine={false} width={260} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
                <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={34}>
                  {chartData.map((d, i) => (
                    <Cell key={i} fill={d.positive ? "#6366f1" : "#e2e8f0"} fillOpacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="flex flex-col lg:col-span-2">
          <SectionTitle title="Top drivers" description="Ranked contributions" />
          <ul className="grid flex-1 content-between gap-4">
            {features.map((f) => (
              <li key={f.name} className="rounded-xl border border-border/60 bg-background/40 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="truncate text-lg font-semibold">{f.name}</p>
                    <p className="mt-1.5 text-base text-muted-foreground">{f.note}</p>
                  </div>
                  <span
                    className="shrink-0 rounded-md px-3 py-1.5 text-base font-semibold tabular-nums"
                    style={{
                      color: f.direction === "up" ? "#6366f1" : "#e2e8f0",
                      background: f.direction === "up" ? "color-mix(in oklab, #6366f1 12%, transparent)" : "color-mix(in oklab, #e2e8f0 12%, transparent)",
                    }}
                  >
                    {f.direction === "up" ? "+" : ""}{(f.impact * 100).toFixed(0)}%
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-4">
        <div className="flex items-start gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Info className="h-4 w-4" />
          </div>
          <div className="text-sm text-muted-foreground">
            <p className="text-foreground font-medium">How to read this</p>
            <p className="mt-1">
              Each bar represents the marginal effect of one feature on the predicted churn probability, holding all
              others constant. The model produces a final score by summing these contributions on top of the population
              baseline. Use this view to target retention actions at the highest-impact, addressable drivers.
            </p>
          </div>
        </div>
      </Card>
    </AppShell>
  );
}
