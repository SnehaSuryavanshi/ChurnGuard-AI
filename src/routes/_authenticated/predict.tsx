import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, RiskBadge, SectionTitle } from "@/components/cg-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { predictChurn, riskLevel, type Contract, type Internet, type Payment } from "@/lib/churn-data";

export const Route = createFileRoute("/_authenticated/predict")({
  head: () => ({
    meta: [
      { title: "Predict Churn — ChurnGuard AI" },
      { name: "description", content: "Score an individual customer's churn risk in real time." },
    ],
  }),
  component: PredictPage,
});

function PredictPage() {
  const [form, setForm] = useState({
    gender: "Male" as "Male" | "Female",
    senior: false,
    partner: true,
    dependents: false,
    tenure: 12,
    phone: true,
    internet: "Fiber optic" as Internet,
    contract: "Month-to-month" as Contract,
    payment: "Electronic check" as Payment,
    monthlyCharges: 78.5,
    totalCharges: 942,
  });
  const [result, setResult] = useState<{ p: number } | null>(null);
  const [loading, setLoading] = useState(false);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const onPredict = () => {
    setLoading(true);
    setResult(null);
    setTimeout(() => {
      const p = predictChurn(form);
      setResult({ p });
      setLoading(false);
    }, 600);
  };

  const r = result ? riskLevel(result.p) : null;

  return (
    <AppShell title="Predict Churn" subtitle="Score a single customer in real time">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle title="Customer attributes" description="Fields mirror the trained model schema." />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FieldSelect label="Gender" value={form.gender} onChange={(v) => set("gender", v as "Male" | "Female")} options={["Male", "Female"]} />
            <FieldSwitch label="Senior citizen" checked={form.senior} onChange={(v) => set("senior", v)} />
            <FieldSwitch label="Has partner" checked={form.partner} onChange={(v) => set("partner", v)} />
            <FieldSwitch label="Has dependents" checked={form.dependents} onChange={(v) => set("dependents", v)} />
            <FieldNumber label="Tenure (months)" value={form.tenure} onChange={(v) => set("tenure", v)} />
            <FieldSwitch label="Phone service" checked={form.phone} onChange={(v) => set("phone", v)} />
            <FieldSelect label="Internet service" value={form.internet} onChange={(v) => set("internet", v as Internet)} options={["DSL", "Fiber optic", "No"]} />
            <FieldSelect label="Contract" value={form.contract} onChange={(v) => set("contract", v as Contract)} options={["Month-to-month", "One year", "Two year"]} />
            <FieldSelect label="Payment method" value={form.payment} onChange={(v) => set("payment", v as Payment)} options={["Electronic check", "Mailed check", "Bank transfer", "Credit card"]} />
            <FieldNumber label="Monthly charges ($)" value={form.monthlyCharges} onChange={(v) => set("monthlyCharges", v)} step={0.5} />
            <FieldNumber label="Total charges ($)" value={form.totalCharges} onChange={(v) => set("totalCharges", v)} step={1} />
          </div>
          <div className="mt-6 flex justify-end">
            <Button onClick={onPredict} disabled={loading} className="gap-2">
              <Sparkles className="h-4 w-4" />
              {loading ? "Scoring…" : "Predict churn"}
            </Button>
          </div>
        </Card>

        <Card>
          <SectionTitle title="Prediction" description="Real-time inference result" />
          {!result && !loading && (
            <div className="grid h-full min-h-[280px] place-items-center rounded-lg border border-dashed border-border/60 p-6 text-center">
              <div>
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-primary/10">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <p className="mt-3 text-sm text-muted-foreground">Fill the form, then click predict.</p>
              </div>
            </div>
          )}
          {loading && (
            <div className="grid h-full min-h-[280px] place-items-center">
              <div className="space-y-3 text-center">
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <p className="text-sm text-muted-foreground">Running model…</p>
              </div>
            </div>
          )}
          {result && r && (
            <div className="animate-fade-in space-y-5">
              <div className="text-center">
                <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Churn probability</div>
                <div className="mt-2 text-5xl font-bold tracking-tight gradient-text">
                  {(result.p * 100).toFixed(1)}%
                </div>
                <div className="mt-3 flex justify-center"><RiskBadge level={r.label} /></div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Risk score</span>
                  <span className="tabular-nums">{Math.round(result.p * 100)} / 100</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${result.p * 100}%`,
                      background: r.tone === "danger" ? "var(--danger)" : r.tone === "warning" ? "var(--warning)" : "var(--success)",
                    }}
                  />
                </div>
                <div className="mt-2 flex justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
                  <span>Low</span><span>Medium</span><span>High</span>
                </div>
              </div>

              <div className="rounded-lg border border-border/60 bg-background/40 p-3 text-xs text-muted-foreground">
                Risk thresholds: <span className="text-success">0–30% Low</span> · <span className="text-warning">31–70% Medium</span> · <span className="text-danger">71–100% High</span>
              </div>

              <div className="flex flex-col gap-2">
                <Button asChild variant="secondary" className="justify-between">
                  <Link to="/explain">See feature impact <ArrowRight className="h-4 w-4" /></Link>
                </Button>
                {result.p > 0.7 && (
                  <Button asChild className="justify-between">
                    <Link to="/recommendations">View retention plays <ArrowRight className="h-4 w-4" /></Link>
                  </Button>
                )}
              </div>
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}

function FieldSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
function FieldNumber({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (v: number) => void; step?: number }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Input type="number" step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value) || 0)} />
    </div>
  );
}
function FieldSwitch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-background/40 px-3 py-2.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
