import type { MonthlyBills } from "@/types/laboratory";

/**
 * Stavke računa (struja, voda, grejanje) uvek se skaliraju tako da zbir bude tačno `totalDue`.
 * Ako su sve stavke 0, koristi se ravnomerna trećina ukupne uplate.
 */
export function normalizeBillsToTotal(totalDue: number, parts: MonthlyBills): MonthlyBills {
  const due = Math.max(0, totalDue);
  if (due === 0) {
    return { electricity: 0, water: 0, heating: 0 };
  }

  const a = Math.max(0, parts.electricity);
  const b = Math.max(0, parts.water);
  const c = Math.max(0, parts.heating);
  const sum = a + b + c;

  if (sum <= 0) {
    const third = due / 3;
    return { electricity: third, water: third, heating: third };
  }

  const k = due / sum;
  return {
    electricity: a * k,
    water: b * k,
    heating: c * k,
  };
}

export function sumBills(b: MonthlyBills): number {
  return b.electricity + b.water + b.heating;
}
