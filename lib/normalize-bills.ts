import type { MonthlyBills } from "@/types/laboratory";

export function sumBills(b: MonthlyBills): number {
  return b.electricity + b.water + b.heating;
}
