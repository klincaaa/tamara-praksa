export type Floor = 1 | 2 | 3;

export interface Laboratory {
  id: string;
  name: string;
  floor: Floor;
  areaSqm: number;
  employeeCount: number;
}

export interface MonthlyBills {
  electricity: number;
  water: number;
  heating: number;
}

export interface LabCostBreakdown {
  laboratoryId: string;
  electricity: number;
  water: number;
  heating: number;
  total: number;
}

export interface AllocationWeights {
  /** Udeo troška raspodeljen prema kvadraturi (0–1). */
  area: number;
  /** Udeo troška raspodeljen prema broju radnika (0–1). */
  employees: number;
}
