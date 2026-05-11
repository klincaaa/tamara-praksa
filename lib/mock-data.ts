import type { Laboratory, MonthlyBills } from "@/types/laboratory";

export const initialLaboratories: Laboratory[] = [
  {
    id: "lab-1",
    name: "Laboratorija biomedicine",
    floor: 1,
    areaSqm: 85,
    employeeCount: 6,
  },
  {
    id: "lab-2",
    name: "Laboratorija hemije",
    floor: 2,
    areaSqm: 72,
    employeeCount: 5,
  },
  {
    id: "lab-3",
    name: "Laboratorija fizike",
    floor: 3,
    areaSqm: 95,
    employeeCount: 8,
  },
];

export const initialMonthlyBills: MonthlyBills = {
  electricity: 125_000,
  water: 42_000,
  heating: 98_000,
};
