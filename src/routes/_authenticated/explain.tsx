import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Info } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, SectionTitle } from "@/components/cg-ui";

export const Route = createFileRoute("/_authenticated/explain")({
  head: () => ({
    meta: [
      { title: "Explainability — ChurnGuard AI" },
      { name: "description", content: "SHAP-style feature importance explaining why a customer may churn." },
    ],
  }),
  component: ExplainPage,
});

const features = [
  { name: "High Monthly Charges", impact: 0.32, direction: "up", note: "Customer pays $89/mo, 28% above cohort median" },
  { name: "Month-to-Month Contract", impact: 0.28, direction: "up", note: "No long-term commitment increases attrition risk 2.4×" },
  { name: "Low Tenure (8 mo)", impact: 0.22, direction: "up", note: "First 12 months represent 64% of all churn events" },
  { name: "Fiber Optic Internet", impact: 0.14, direction: "up", note: "Premium service tier with elevated price sensitivity" },
  { name: "Electronic Check Payment", impact: 0.09, direction: "up", note: "Correlates with shorter customer lifecycles" },
  { name: "No Tech Support Add-on", impact: 0.07, direction: "up", note: "Unresolved issues predict downgrade & exit" },
  { name: "Has Partner", impact: -0.11, direction: "down", note: "Household accounts churn 18% less often" },
  { name: "2+ Year Customer", impact: -0.08, direction: "down", note: "Loyalty inertia reduces near-term churn" },
];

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
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <SectionTitle
            title="SHAP-style feature impact"
            description="Positive values push churn probability up; negative values pull it down."
          />
          <div className="h-[420px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} unit="%" />
                <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={170} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {chartData.map((d, i) => (
                    <Cell key={i} fill={d.positive ? "var(--danger)" : "var(--success)"} fillOpacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <SectionTitle title="Top drivers" description="Ranked contributions" />
          <ul className="space-y-2.5">
            {features.map((f) => (
              <li key={f.name} className="rounded-lg border border-border/60 bg-background/40 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{f.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{f.note}</p>
                  </div>
                  <span
                    className="shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums"
                    style={{
                      color: f.direction === "up" ? "var(--danger)" : "var(--success)",
                      background: f.direction === "up" ? "color-mix(in oklab, var(--danger) 12%, transparent)" : "color-mix(in oklab, var(--success) 12%, transparent)",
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
