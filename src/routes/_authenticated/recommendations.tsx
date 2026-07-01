import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  BadgePercent,
  ArrowUpCircle,
  FileSignature,
  PhoneCall,
  CheckCircle2,
  Check,
  Send,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, RiskBadge } from "@/components/cg-ui";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { customers } from "@/lib/churn-data";

export const Route = createFileRoute("/_authenticated/recommendations")({
  head: () => ({
    meta: [
      { title: "Retention Recommendations — ChurnGuard AI" },
      { name: "description", content: "Targeted retention plays for high-risk customers." },
    ],
  }),
  component: RecommendationsPage,
});

type PlayId = "discount" | "upgrade" | "contract" | "call";

interface Play {
  id: PlayId;
  icon: typeof BadgePercent;
  title: string;
  impact: string;
  cost: string;
  description: string;
  cta: string;
  /** What actually happens when the play runs */
  action: string;
  messagePreview: string;
}

const plays: Play[] = [
  {
    id: "discount",
    icon: BadgePercent,
    title: "Discount Offer",
    impact: "−24% churn",
    cost: "$8.40 / customer",
    description: "Apply a 20% loyalty discount for the next 6 billing cycles. Best for price-sensitive fiber customers.",
    cta: "Send offer",
    action: "Emails a personalized 20% discount code to each targeted customer and logs the offer to their account.",
    messagePreview:
      "Hi {{name}} — as a thank-you for being with us, here's 20% off your next 6 bills. Code: LOYAL20. No action needed, it applies automatically.",
  },
  {
    id: "upgrade",
    icon: ArrowUpCircle,
    title: "Upgrade Plan",
    impact: "−18% churn",
    cost: "Revenue positive",
    description: "Bundle premium streaming + tech support at a discounted rate to increase perceived value.",
    cta: "Propose bundle",
    action: "Sends an in-app + email proposal to add Streaming + Tech Support at a bundled price with 1-click accept.",
    messagePreview:
      "Get more from your plan: add Streaming + Tech Support for $5/mo (normally $12). Accept in one tap — cancel anytime.",
  },
  {
    id: "contract",
    icon: FileSignature,
    title: "Annual Contract Migration",
    impact: "−41% churn",
    cost: "−$3 ARPU / month",
    description: "Convert month-to-month customers to a 12-month plan with a small monthly credit.",
    cta: "Send contract",
    action: "Sends a pre-filled 12-month agreement with a $3/mo credit; customers e-sign to activate.",
    messagePreview:
      "Lock in your rate for 12 months and save $3/mo. Review and e-sign your new agreement here — takes about a minute.",
  },
  {
    id: "call",
    icon: PhoneCall,
    title: "Customer Success Call",
    impact: "−12% churn",
    cost: "$22 / contact",
    description: "Personalized check-in from a CSM within 48 hours, with a tailored health-of-account report.",
    cta: "Schedule call",
    action: "Creates a task in the CSM queue with the account health report attached. First available slot within 48h.",
    messagePreview:
      "One of our specialists would like to check in with you. Pick a time that works: {{scheduling_link}}.",
  },
];

function RecommendationsPage() {
  // Real high-risk targeting from the dataset
  const targets = useMemo(() => customers.filter((c) => c.churnProb > 0.7), []);
  const targetCount = targets.length;
  const revenueAtRisk = useMemo(
    () => targets.reduce((s, c) => s + c.monthlyCharges * 12, 0),
    [targets],
  );

  const [selected, setSelected] = useState<Set<PlayId>>(new Set());
  const [sent, setSent] = useState<Set<PlayId>>(new Set());
  const [openPlay, setOpenPlay] = useState<Play | null>(null);

  const toggle = (id: PlayId) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const runPlay = (play: Play) => {
    setSent((prev) => new Set(prev).add(play.id));
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(play.id);
      return next;
    });
    toast.success(`${play.title} launched`, {
      description: `${targetCount} customers targeted · ${play.action}`,
      icon: <Check className="h-4 w-4" />,
    });
    setOpenPlay(null);
  };

  const applySelected = () => {
    if (selected.size === 0) {
      toast.info("Select at least one play to apply.");
      return;
    }
    const running = plays.filter((p) => selected.has(p.id));
    setSent((prev) => {
      const next = new Set(prev);
      running.forEach((p) => next.add(p.id));
      return next;
    });
    setSelected(new Set());
    toast.success(`${running.length} play${running.length > 1 ? "s" : ""} launched`, {
      description: running.map((p) => p.title).join(" · "),
      icon: <Send className="h-4 w-4" />,
    });
  };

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
            <h2 className="mt-1 text-lg font-semibold">
              {targetCount.toLocaleString()} customers · ${(revenueAtRisk / 1000).toFixed(1)}k annual revenue at risk
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Tick the plays you want, then Apply — or launch any single play from its card.
              {selected.size > 0 && (
                <span className="ml-1 font-medium text-foreground">
                  {selected.size} selected.
                </span>
              )}
            </p>
          </div>
          <Button className="gap-2" onClick={applySelected} disabled={selected.size === 0}>
            <CheckCircle2 className="h-4 w-4" /> Apply selected plays
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {plays.map((p) => {
          const Icon = p.icon;
          const isSelected = selected.has(p.id);
          const isSent = sent.has(p.id);
          return (
            <Card
              key={p.id}
              className={`group relative overflow-hidden transition-all ${
                isSelected ? "border-primary/60 ring-1 ring-primary/30" : "hover:border-primary/40"
              }`}
            >
              <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-primary/5 blur-2xl" />
              <div className="flex items-start gap-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary ring-1 ring-primary/20">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={`sel-${p.id}`}
                        checked={isSelected}
                        onCheckedChange={() => toggle(p.id)}
                        aria-label={`Select ${p.title}`}
                      />
                      <label htmlFor={`sel-${p.id}`} className="cursor-pointer text-base font-semibold">
                        {p.title}
                      </label>
                    </div>
                    <span className="rounded-md bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                      {p.impact}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-muted-foreground">{p.description}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                    <span className="text-xs text-muted-foreground">{p.cost}</span>
                    {isSent ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-success/10 px-2 py-1 text-xs font-medium text-success">
                        <Check className="h-3.5 w-3.5" /> Launched
                      </span>
                    ) : (
                      <Button size="sm" variant="secondary" onClick={() => setOpenPlay(p)}>
                        {p.cta}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!openPlay} onOpenChange={(o) => !o && setOpenPlay(null)}>
        <DialogContent className="sm:max-w-lg">
          {openPlay && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <openPlay.icon className="h-5 w-5 text-primary" />
                  {openPlay.cta}: {openPlay.title}
                </DialogTitle>
                <DialogDescription>{openPlay.action}</DialogDescription>
              </DialogHeader>

              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2 rounded-lg border border-border/60 bg-background/40 p-3 text-center">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Targets</p>
                    <p className="mt-0.5 text-sm font-semibold">{targetCount}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Est. impact</p>
                    <p className="mt-0.5 text-sm font-semibold text-success">{openPlay.impact}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Cost</p>
                    <p className="mt-0.5 text-sm font-semibold">{openPlay.cost}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Message preview
                  </p>
                  <p className="mt-1.5 rounded-md border border-border/60 bg-muted/30 p-3 text-sm italic text-foreground/90">
                    "{openPlay.messagePreview}"
                  </p>
                </div>
              </div>

              <DialogFooter>
                <Button variant="ghost" onClick={() => setOpenPlay(null)}>Cancel</Button>
                <Button onClick={() => runPlay(openPlay)} className="gap-2">
                  <Send className="h-4 w-4" /> Confirm & launch
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
