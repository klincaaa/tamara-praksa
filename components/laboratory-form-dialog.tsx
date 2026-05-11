"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Floor, Laboratory } from "@/types/laboratory";

const FLOORS: { value: Floor; label: string }[] = [
  { value: 1, label: "1. sprat" },
  { value: 2, label: "2. sprat" },
  { value: 3, label: "3. sprat" },
];

function parsePositiveNumber(raw: string, fallback: number): number {
  const n = Number(String(raw).replace(/\s/g, "").replace(",", "."));
  if (!Number.isFinite(n) || n < 0) return fallback;
  return n;
}

function parseIntPositive(raw: string, fallback: number): number {
  const n = parseInt(String(raw).replace(/\s/g, ""), 10);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return n;
}

export function LaboratoryFormDialog({
  open,
  onOpenChange,
  mode,
  initial,
  existingFloors,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  initial: Laboratory | null;
  /** Spratovi koji su već zauzeti (pri dodavanju — trenutna lab se isključuje u roditelju). */
  existingFloors: Floor[];
  onSave: (lab: Omit<Laboratory, "id"> & { id?: string }) => void;
}) {
  const defaultFloor = React.useMemo(() => {
    const free = FLOORS.find((f) => !existingFloors.includes(f.value))?.value ?? 1;
    return free;
  }, [existingFloors]);

  const [name, setName] = React.useState(() =>
    mode === "edit" && initial ? initial.name : ""
  );
  const [floor, setFloor] = React.useState<Floor>(() =>
    mode === "edit" && initial ? initial.floor : defaultFloor
  );
  const [areaSqm, setAreaSqm] = React.useState(() =>
    mode === "edit" && initial ? String(initial.areaSqm) : ""
  );
  const [employeeCount, setEmployeeCount] = React.useState(() =>
    mode === "edit" && initial ? String(initial.employeeCount) : ""
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const area = parsePositiveNumber(areaSqm, 0);
    const employees = parseIntPositive(employeeCount, 0);
    const trimmed = name.trim() || "Laboratorija bez naziva";

    if (mode === "edit" && initial) {
      onSave({
        id: initial.id,
        name: trimmed,
        floor,
        areaSqm: area,
        employeeCount: employees,
      });
    } else {
      onSave({
        name: trimmed,
        floor,
        areaSqm: area,
        employeeCount: employees,
      });
    }
    onOpenChange(false);
  }

  const floorOptions = FLOORS.filter((f) => {
    if (mode === "edit" && initial && f.value === initial.floor) return true;
    return !existingFloors.includes(f.value);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{mode === "create" ? "Nova laboratorija" : "Izmena laboratorije"}</DialogTitle>
            <DialogDescription>
              Jedna laboratorija po spratu. Raspodela troškova koristi 50% prema kvadraturi i 50% prema broju
              radnika u odnosu na ukupne vrednosti zgrade.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="lab-name">Naziv</Label>
              <Input
                id="lab-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="npr. Laboratorija mikrobiologije"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="lab-floor">Sprat</Label>
              <select
                id="lab-floor"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                value={floor}
                onChange={(e) => setFloor(Number(e.target.value) as Floor)}
              >
                {floorOptions.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 sm:gap-4">
              <div className="grid gap-2">
                <Label htmlFor="lab-area">Kvadratura (m²)</Label>
                <Input
                  id="lab-area"
                  inputMode="decimal"
                  value={areaSqm}
                  onChange={(e) => setAreaSqm(e.target.value)}
                  placeholder="npr. 85"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="lab-employees">Broj radnika</Label>
                <Input
                  id="lab-employees"
                  inputMode="numeric"
                  value={employeeCount}
                  onChange={(e) => setEmployeeCount(e.target.value)}
                  placeholder="npr. 6"
                  required
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Otkaži
            </Button>
            <Button type="submit">Sačuvaj</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
