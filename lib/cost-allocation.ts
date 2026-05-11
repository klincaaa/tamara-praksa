import type {
  AllocationWeights,
  LabCostBreakdown,
  Laboratory,
  MonthlyBills,
} from "@/types/laboratory";

const DEFAULT_WEIGHTS: AllocationWeights = { area: 0.5, employees: 0.5 };

function normalizeWeights(weights: Partial<AllocationWeights>): AllocationWeights {
  const area = weights.area ?? DEFAULT_WEIGHTS.area;
  const employees = weights.employees ?? DEFAULT_WEIGHTS.employees;
  const sum = area + employees;
  if (sum <= 0) return { area: 0.5, employees: 0.5 };
  return { area: area / sum, employees: employees / sum };
}

/**
 * Za svaki račun (struja, voda, grejanje) raspodela je hibridna:
 * deo proporcionalan udelu laboratorije u ukupnoj kvadraturi zgrade,
 * deo proporcionalan udelu u ukupnom broju radnika.
 */
export function allocateBillToLabs(
  totalBill: number,
  labs: Laboratory[],
  weights: Partial<AllocationWeights> = DEFAULT_WEIGHTS
): number[] {
  if (labs.length === 0) return [];
  const w = normalizeWeights(weights);

  const totalArea = labs.reduce((s, l) => s + Math.max(0, l.areaSqm), 0);
  const totalEmployees = labs.reduce((s, l) => s + Math.max(0, l.employeeCount), 0);

  return labs.map((lab) => {
    const area = Math.max(0, lab.areaSqm);
    const emp = Math.max(0, lab.employeeCount);

    let areaPart = 0;
    let empPart = 0;

    if (totalArea > 0) {
      areaPart = w.area * (area / totalArea);
    }
    if (totalEmployees > 0) {
      empPart = w.employees * (emp / totalEmployees);
    }

    // Ako je jedan kriterijum nula ukupno, ceo relevantni deo ide drugim kriterijumom
    let share = areaPart + empPart;
    if (totalArea <= 0 && totalEmployees > 0) {
      share = emp / totalEmployees;
    } else if (totalEmployees <= 0 && totalArea > 0) {
      share = area / totalArea;
    } else if (totalArea <= 0 && totalEmployees <= 0) {
      share = labs.length > 0 ? 1 / labs.length : 0;
    }

    return totalBill * share;
  });
}

export function computeAllAllocations(
  labs: Laboratory[],
  bills: MonthlyBills,
  weights?: Partial<AllocationWeights>
): LabCostBreakdown[] {
  const elec = allocateBillToLabs(bills.electricity, labs, weights);
  const water = allocateBillToLabs(bills.water, labs, weights);
  const heat = allocateBillToLabs(bills.heating, labs, weights);

  return labs.map((lab, i) => {
    const e = elec[i] ?? 0;
    const w = water[i] ?? 0;
    const h = heat[i] ?? 0;
    return {
      laboratoryId: lab.id,
      electricity: e,
      water: w,
      heating: h,
      total: e + w + h,
    };
  });
}

export function roundMoney(value: number, decimals = 2): number {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}
