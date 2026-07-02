import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, User, AlertTriangle, Target, ChevronRight } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AppShell } from "@/components/app-shell";
import { Card, SectionTitle } from "@/components/cg-ui";
import { customers, riskLevel } from "@/lib/churn-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/customers_/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Customer ${params.id} — ChurnGuard AI` },
      { name: "description", content: `Churn risk profile and SHAP analysis for customer ${params.id}.` },
    ],
  }),
  loader: ({ params }) => {
    const customer = customers.find((c) => c.id === params.id);
    if (!customer) throw notFound();
    return { customer };
  },
  errorComponent: ({ error }) => (
    <AppShell title="Error" subtitle="Something went wrong">
      <Card><p className="text-sm text-muted-foreground">{error.message}</p></Card>
    </AppShell>
  ),
  notFoundComponent: () => (
    <AppShell title="Not Found" subtitle="No such customer">
      <Card>
        <p className="text-sm text-muted-foreground">Customer not found.</p>
        <Link to="/customers" className="mt-3 inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to Risk Explorer
        </Link>
      </Card>
    </AppShell>
  ),
  component: CustomerDetailPage,
});

function CustomerDetailPage() {
  const { customer: c } = Route.useLoaderData();
  const r = riskLevel(c.churnProb);
  const pct = Math.round(c.churnProb * 100);

  // Per-customer SHAP-style contributions
  const features: { name: string; value: number }[] = [];
  if (c.contract === "Month-to-month") features.push({ name: `Contract Type (${c.contract})`, value: 0.32 });
  else if (c.contract === "Two year") features.push({ name: `Contract Type (${c.contract})`, value: -0.22 });
  else features.push({ name: `Contract Type (${c.contract})`, value: -0.05 });

  features.push({
    name: `Monthly Charges ($${c.monthlyCharges.toFixed(0)}/mo)`,
    value: c.monthlyCharges > 80 ? 0.24 : c.monthlyCharges > 60 ? 0.1 : -0.08,
  });
  features.push({
    name: `Tenure (${c.tenure} months)`,
    value: c.tenure < 12 ? 0.26 : c.tenure > 48 ? -0.2 : -0.04,
  });
  if (c.internet === "Fiber optic") features.push({ name: "Fiber Optic Internet", value: 0.16 });
  else if (c.internet === "No") features.push({ name: "No Internet Service", value: -0.1 });
  if (c.senior) features.push({ name: "Senior Citizen", value: 0.08 });
  if (c.partner) features.push({ name: "Has Partner", value: -0.09 });
  if (c.payment === "Electronic check") features.push({ name: "Electronic Check Payment", value: 0.09 });

  features.sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
  const chartData = features.map((f) => ({ name: f.name, value: +(f.value * 100).toFixed(1) }));

  const tooltipStyle = {
    backgroundColor: "var(--card)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    fontSize: 12,
    color: "var(--foreground)",
  };

  const reason = c.contract === "Month-to-month"
    ? "The month-to-month contract is a primary risk factor."
    : c.tenure < 12
    ? "Low tenure dramatically increases churn likelihood in the first year."
    : "Combined service and pricing factors elevate this account's risk.";
  const chargesNote = c.monthlyCharges > 80 ? " High monthly charges increase churn risk significantly." : "";

  return (
    <AppShell
      title={`Customer ${c.id}`}
      subtitle="Deep dive into the drivers behind this customer's risk profile."
      actions={
        <div className="flex items-center gap-2">
          <Link
            to="/customers"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-border/60 px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </Link>
          <span
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-semibold ring-1 ring-inset",
              r.tone === "danger" && "bg-danger/10 text-danger ring-danger/30",
              r.tone === "warning" && "bg-warning/10 text-warning ring-warning/30",
              r.tone === "success" && "bg-success/10 text-success ring-success/30",
            )}
          >
            {pct}% {r.label.toUpperCase()} RISK
          </span>
        </div>
      }
    >
      <div className="mb-2 flex items-center gap-2 text-lg font-semibold">
        <User className="h-5 w-5 text-primary" />
        Customer {c.id}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Profile Summary */}
        <Card>
          <SectionTitle title="Profile Summary" />
          <dl className="divide-y divide-border/40">
            <Row label="Monthly Charges" value={`$${c.monthlyCharges.toFixed(2)}`} />
            <Row label="Total Charges" value={`$${c.totalCharges.toFixed(2)}`} />
            <Row label="Tenure" value={`${c.tenure} Months`} />
            <Row label="Contract" value={c.contract} />
            <Row label="Internet Service" value={c.internet} />
            <Row label="Payment Method" value={c.payment} />
            <Row label="Gender" value={c.gender} />
            <Row label="Senior Citizen" value={c.senior ? "Yes" : "No"} />
            <Row label="Partner" value={c.partner ? "Yes" : "No"} />
            <Row label="Dependents" value={c.dependents ? "Yes" : "No"} />
            <Row label="Actual Churn Label" value={c.churned ? "Churned" : "Retained"} />
          </dl>
        </Card>

        {/* Why this matters */}
        <Card className="flex flex-col">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-warning" />
            <h2 className="text-base font-semibold tracking-tight">Why this matters</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            "This customer has a <span className="font-semibold text-foreground">{pct}%</span> churn probability. {reason}{chargesNote}"
          </p>

          <div className="mt-4 flex-1">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Suggested Actions</p>
            <ActionList
              actions={[
                {
                  label: "Annual Contract Migration",
                  description: "Convert to a 12-month agreement with a small loyalty credit. Strongest retention lever available.",
                  delta: "-0.42%",
                },
                {
                  label: "Loyalty Discount Offer",
                  description: "Apply a 20% discount for the next 6 billing cycles. Best for price-sensitive accounts.",
                  delta: "-0.28%",
                },
                {
                  label: "Service Quality Audit",
                  description: "Run a proactive network health review and share a personalized report with the customer.",
                  delta: "-0.18%",
                },
                {
                  label: "Customer Success Call",
                  description: "Book a 15-minute check-in from a CSM within 48 hours to surface concerns early.",
                  delta: "-0.15%",
                },
              ]}
            />
          </div>
        </Card>
      </div>

      {/* SHAP Value Analysis */}
      <Card className="mt-4">
        <SectionTitle
          title="SHAP Value Analysis"
          description="Visual breakdown of how each feature pushes the churn probability up (red) or down (blue)."
        />
        <div className="h-[380px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ left: 40, right: 30 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} unit="%" domain={[-50, 50]} />
              <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={180} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.2 }} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {chartData.map((d, i) => (
                  <Cell key={i} fill={d.value >= 0 ? "var(--danger)" : "var(--primary)"} fillOpacity={0.9} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 flex items-center justify-center gap-6 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--primary)" }} />
            Decreases Risk (Retains)
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--danger)" }} />
            Increases Risk (Churns)
          </span>
        </div>
      </Card>
    </AppShell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-3 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

interface ActionItem {
  label: string;
  description: string;
  delta: string;
  icon?: React.ElementType;
}

function ActionList({ actions }: { actions: ActionItem[] }) {
  return (
    <div className="flex flex-col gap-3">
      {actions.map((a, i) => (
        <div
          key={i}
          className="group flex items-start gap-3 rounded-xl border border-border/60 bg-background/40 p-4 transition-colors hover:border-primary/40 hover:bg-background/60"
        >
          <div className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/20">
            <Target className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-foreground">{a.label}</p>
              <span className="shrink-0 rounded-md bg-primary/10 px-2 py-1 text-xs font-bold text-primary tabular-nums">
                {a.delta}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{a.description}</p>
          </div>
          <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      ))}
    </div>
  );
}
