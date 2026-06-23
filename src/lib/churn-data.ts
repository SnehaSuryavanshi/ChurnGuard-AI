// Real Telco Customer Churn dataset (IBM sample) wired into the app.
import raw from "@/data/telco-customers.json";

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
  /** Actual churn label from the source dataset */
  churned: boolean;
}

export const customers: Customer[] = raw as Customer[];
export const DATASET_NAME = "IBM Telco Customer Churn";
export const DATASET_SIZE = customers.length;

export function riskLevel(p: number): { label: "Low" | "Medium" | "High"; tone: "success" | "warning" | "danger" } {
  if (p <= 0.3) return { label: "Low", tone: "success" };
  if (p <= 0.7) return { label: "Medium", tone: "warning" };
  return { label: "High", tone: "danger" };
}

export const metrics = (() => {
  const total = customers.length;
  const actualChurners = customers.filter((c) => c.churned).length;
  const high = customers.filter((c) => c.churnProb > 0.7).length;
  const churnRate = actualChurners / total;
  const revenueAtRisk = customers
    .filter((c) => c.churnProb > 0.7)
    .reduce((s, c) => s + c.monthlyCharges * 12, 0);
  return {
    total,
    churnRate,
    retentionRate: 1 - churnRate,
    high,
    revenueAtRisk,
    actualChurners,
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
