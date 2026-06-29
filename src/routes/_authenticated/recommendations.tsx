import { createFileRoute } from "@tanstack/react-router";
import { BadgePercent, ArrowUpCircle, FileSignature, PhoneCall, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, RiskBadge } from "@/components/cg-ui";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/recommendations")({
  head: () => ({
    meta: [
      { title: "Retention Recommendations — ChurnGuard AI" },
      { name: "description", content: "Targeted retention plays for high-risk customers." },
    ],
  }),
  component: RecommendationsPage,
});

const plays = [
  {
    icon: BadgePercent,
    title: "Discount Offer",
    impact: "−24% churn",
    cost: "$8.40 / customer",
    description: "Apply a 20% loyalty discount for the next 6 billing cycles. Best for price-sensitive fiber customers.",
    cta: "Send offer",
  },
  {
    icon: ArrowUpCircle,
    title: "Upgrade Plan",
    impact: "−18% churn",
    cost: "Revenue positive",
    description: "Bundle premium streaming + tech support at a discounted rate to increase perceived value.",
    cta: "Propose bundle",
  },
  {
    icon: FileSignature,
    title: "Annual Contract Migration",
    impact: "−41% churn",
    cost: "−$3 ARPU / month",
    description: "Convert month-to-month customers to a 12-month plan with a small monthly credit.",
    cta: "Send contract",
  },
  {
    icon: PhoneCall,
    title: "Customer Success Call",
    impact: "−12% churn",
    cost: "$22 / contact",
    description: "Personalized check-in from a CSM within 48 hours, with a tailored health-of-account report.",
    cta: "Schedule call",
  },
];

function RecommendationsPage() {
  return (
    <AppShell
      title="Retention Recommendations"
      subtitle="Playbook activated for customers with risk score > 70%"
      actions={<RiskBadge level="High" />}
    >
      <Card className="mb-4">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Targeting</p>
            <h2 className="mt-1 text-lg font-semibold">42 customers · $51.3k annual revenue at risk</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose one or more plays. Each card shows expected lift and unit economics.
            </p>
          </div>
          <Button className="gap-2">
            <CheckCircle2 className="h-4 w-4" /> Apply selected plays
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {plays.map((p) => {
          const Icon = p.icon;
          return (
            <Card key={p.title} className="group relative overflow-hidden transition-all hover:border-primary/40">
              <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-primary/5 blur-2xl transition-opacity group-hover:opacity-100 opacity-0" />
              <div className="flex items-start gap-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary ring-1 ring-primary/20">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold">{p.title}</h3>
                    <span className="rounded-md bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                      {p.impact}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-muted-foreground">{p.description}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                    <span className="text-xs text-muted-foreground">{p.cost}</span>
                    <Button size="sm" variant="secondary">{p.cta}</Button>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </AppShell>
  );
}
