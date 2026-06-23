// Mock dataset for ChurnGuard AI — deterministic, realistic-looking
export type Contract = "Month-to-month" | "One year" | "Two year";
export type Internet = "DSL" | "Fiber optic" | "No";
export type Payment = "Electronic check" | "Mailed check" | "Bank transfer" | "Credit card";

export interface Customer {
  id: string;
  gender: "Male" | "Female";
  senior: boolean;
  partner: boolean;
  dependents: boolean;
  tenure: number;
  phone: boolean;
  internet: Internet;
  contract: Contract;
  payment: Payment;
  monthlyCharges: number;
  totalCharges: number;
  churnProb: number;
}

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

const contracts: Contract[] = ["Month-to-month", "One year", "Two year"];
const internets: Internet[] = ["DSL", "Fiber optic", "No"];
const payments: Payment[] = ["Electronic check", "Mailed check", "Bank transfer", "Credit card"];

export const customers: Customer[] = (() => {
  const rng = seeded(42);
  const list: Customer[] = [];
  for (let i = 0; i < 240; i++) {
    const tenure = Math.floor(rng() * 72) + 1;
    const contract = contracts[Math.floor(rng() * 3)];
    const internet = internets[Math.floor(rng() * 3)];
    const monthlyCharges = +(20 + rng() * 100).toFixed(2);
    const senior = rng() < 0.18;
    const partner = rng() < 0.5;
    const dependents = rng() < 0.3;

    let p = 0.15;
    if (contract === "Month-to-month") p += 0.35;
    if (contract === "Two year") p -= 0.18;
    if (internet === "Fiber optic") p += 0.18;
    if (internet === "No") p -= 0.1;
    if (tenure < 12) p += 0.22;
    if (tenure > 48) p -= 0.18;
    if (monthlyCharges > 80) p += 0.12;
    if (senior) p += 0.08;
    if (!partner) p += 0.04;
    p += (rng() - 0.5) * 0.18;
    p = Math.max(0.02, Math.min(0.98, p));

    list.push({
      id: `CG-${(10000 + i).toString()}`,
      gender: rng() < 0.5 ? "Male" : "Female",
      senior,
      partner,
      dependents,
      tenure,
      phone: rng() < 0.9,
      internet,
      contract,
      payment: payments[Math.floor(rng() * 4)],
      monthlyCharges,
      totalCharges: +(monthlyCharges * tenure).toFixed(2),
      churnProb: +p.toFixed(3),
    });
  }
  return list;
})();

export function riskLevel(p: number): { label: "Low" | "Medium" | "High"; tone: "success" | "warning" | "danger" } {
  if (p <= 0.3) return { label: "Low", tone: "success" };
  if (p <= 0.7) return { label: "Medium", tone: "warning" };
  return { label: "High", tone: "danger" };
}

export const metrics = (() => {
  const total = customers.length;
  const churners = customers.filter((c) => c.churnProb > 0.5).length;
  const high = customers.filter((c) => c.churnProb > 0.7).length;
  const churnRate = churners / total;
  const revenueAtRisk = customers
    .filter((c) => c.churnProb > 0.7)
    .reduce((s, c) => s + c.monthlyCharges * 12, 0);
  return {
    total,
    churnRate,
    retentionRate: 1 - churnRate,
    high,
    revenueAtRisk,
  };
})();

// Predict for arbitrary inputs (same heuristic as dataset generator)
export function predictChurn(input: {
  tenure: number;
  contract: Contract;
  internet: Internet;
  monthlyCharges: number;
  senior: boolean;
  partner: boolean;
}): number {
  let p = 0.15;
  if (input.contract === "Month-to-month") p += 0.35;
  if (input.contract === "Two year") p -= 0.18;
  if (input.internet === "Fiber optic") p += 0.18;
  if (input.internet === "No") p -= 0.1;
  if (input.tenure < 12) p += 0.22;
  if (input.tenure > 48) p -= 0.18;
  if (input.monthlyCharges > 80) p += 0.12;
  if (input.senior) p += 0.08;
  if (!input.partner) p += 0.04;
  return Math.max(0.02, Math.min(0.98, p));
}
