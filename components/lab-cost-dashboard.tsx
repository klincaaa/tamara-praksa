"use client";

import * as React from "react";
import { Building2, Plus } from "lucide-react";

import { BillsFormDialog } from "@/components/bills-form-dialog";
import { BillsSummaryCards } from "@/components/bills-summary-cards";
import { FloorPaymentCards } from "@/components/floor-payment-cards";
import { LaboratoriesTable } from "@/components/laboratories-table";
import { LaboratoryFormDialog } from "@/components/laboratory-form-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { computeAllAllocations, roundMoney } from "@/lib/cost-allocation";
import { formatRsd } from "@/lib/format";
import { initialLaboratories, initialMonthlyBills } from "@/lib/mock-data";
import type { Floor, Laboratory, MonthlyBills } from "@/types/laboratory";

export function LabCostDashboard() {
  const [labs, setLabs] = React.useState<Laboratory[]>(initialLaboratories);
  const [bills, setBills] = React.useState<MonthlyBills>(initialMonthlyBills);
  const [billsDialogOpen, setBillsDialogOpen] = React.useState(false);
  const [billsDialogEpoch, setBillsDialogEpoch] = React.useState(0);
  const [labDialogOpen, setLabDialogOpen] = React.useState(false);
  const [labDialogEpoch, setLabDialogEpoch] = React.useState(0);
  const [labDialogMode, setLabDialogMode] = React.useState<"create" | "edit">("create");
  const [editingLab, setEditingLab] = React.useState<Laboratory | null>(null);

  function openBillsDialog() {
    setBillsDialogEpoch((e) => e + 1);
    setBillsDialogOpen(true);
  }

  const allocations = React.useMemo(() => computeAllAllocations(labs, bills), [labs, bills]);

  const breakdownById = React.useMemo(() => {
    const m = new Map<string, (typeof allocations)[number]>();
    for (const row of allocations) {
      m.set(row.laboratoryId, row);
    }
    return m;
  }, [allocations]);

  const billsTotal = bills.electricity + bills.water + bills.heating;

  const allocatedTotals = React.useMemo(() => {
    return allocations.reduce(
      (acc, row) => {
        acc.electricity += row.electricity;
        acc.water += row.water;
        acc.heating += row.heating;
        acc.all += row.total;
        return acc;
      },
      { electricity: 0, water: 0, heating: 0, all: 0 }
    );
  }, [allocations]);

  const occupiedFloors = labs.map((l) => l.floor);

  const existingFloorsForLabDialog =
    labDialogMode === "edit" && editingLab
      ? (labs.filter((l) => l.id !== editingLab.id).map((l) => l.floor) as Floor[])
      : (occupiedFloors as Floor[]);

  function openCreateLab() {
    setLabDialogMode("create");
    setEditingLab(null);
    setLabDialogEpoch((e) => e + 1);
    setLabDialogOpen(true);
  }

  function openEditLab(lab: Laboratory) {
    setLabDialogMode("edit");
    setEditingLab(lab);
    setLabDialogEpoch((e) => e + 1);
    setLabDialogOpen(true);
  }

  function handleSaveLab(payload: Omit<Laboratory, "id"> & { id?: string }) {
    if (labDialogMode === "edit" && payload.id) {
      setLabs((prev) =>
        prev.map((l) =>
          l.id === payload.id
            ? {
                id: payload.id,
                name: payload.name,
                floor: payload.floor,
                areaSqm: payload.areaSqm,
                employeeCount: payload.employeeCount,
              }
            : l
        )
      );
      return;
    }

    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `lab-${Date.now()}`;
    setLabs((prev) => [...prev, { id, name: payload.name, floor: payload.floor, areaSqm: payload.areaSqm, employeeCount: payload.employeeCount }]);
  }

  const canAddLab = labs.length < 3;

  return (
    <div className="min-h-full bg-muted/30">
      <header className="border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow">
              <Building2 className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Obračun troškova laboratorija</h1>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                Unesite <strong>stavke sa računa</strong> (struja, voda, grejanje) — ukupan iznos se samo sabira.
                Aplikacija računa koliko pripada svakom <strong>spratu</strong> (laboratoriji). Raspodela: polovina
                prema kvadraturi, polovina prema broju radnika.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={openBillsDialog}>
              Stavke sa računa
            </Button>
            <Button type="button" onClick={openCreateLab} disabled={!canAddLab}>
              <Plus className="h-4 w-4" />
              Nova laboratorija
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <BillsSummaryCards bills={bills} total={billsTotal} onEdit={openBillsDialog} />

        <Card>
          <CardHeader>
            <CardTitle>Uplata po spratovima</CardTitle>
            <CardDescription>
              Zbir po spratovima jednak je zbiru sa računa (uz moguće sitno odstupanje od zaokruživanja na dve
              decimale).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FloorPaymentCards labs={labs} breakdownById={breakdownById} grandTotal={billsTotal} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Laboratorije i detalji</CardTitle>
              <CardDescription>
                Jedna laboratorija po spratu. Izmena podataka ili stavki sa računa odmah menja obračun.
              </CardDescription>
            </div>
            {!canAddLab ? (
              <p className="text-xs text-muted-foreground">Sva tri sprata su popunjena.</p>
            ) : null}
          </CardHeader>
          <CardContent className="space-y-6">
            <LaboratoriesTable labs={labs} breakdownById={breakdownById} onEdit={openEditLab} />
            <Separator />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border bg-muted/40 p-4">
                <p className="text-xs font-medium text-muted-foreground">Zbir struja (lab)</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{formatRsd(roundMoney(allocatedTotals.electricity))}</p>
                <p className="mt-1 text-xs text-muted-foreground">Račun: {formatRsd(bills.electricity)}</p>
              </div>
              <div className="rounded-lg border bg-muted/40 p-4">
                <p className="text-xs font-medium text-muted-foreground">Zbir voda (lab)</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{formatRsd(roundMoney(allocatedTotals.water))}</p>
                <p className="mt-1 text-xs text-muted-foreground">Račun: {formatRsd(bills.water)}</p>
              </div>
              <div className="rounded-lg border bg-muted/40 p-4">
                <p className="text-xs font-medium text-muted-foreground">Zbir grejanje (lab)</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{formatRsd(roundMoney(allocatedTotals.heating))}</p>
                <p className="mt-1 text-xs text-muted-foreground">Račun: {formatRsd(bills.heating)}</p>
              </div>
              <div className="rounded-lg border bg-primary/10 p-4">
                <p className="text-xs font-medium text-muted-foreground">Ukupno dodeljeno</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{formatRsd(roundMoney(allocatedTotals.all))}</p>
                <p className="mt-1 text-xs text-muted-foreground">Zbir sa računa: {formatRsd(billsTotal)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <BillsFormDialog
        key={`bills-${billsDialogEpoch}`}
        open={billsDialogOpen}
        onOpenChange={setBillsDialogOpen}
        bills={bills}
        onSave={setBills}
      />

      <LaboratoryFormDialog
        key={`lab-${labDialogEpoch}-${labDialogMode}-${editingLab?.id ?? "new"}`}
        open={labDialogOpen}
        onOpenChange={setLabDialogOpen}
        mode={labDialogMode}
        initial={editingLab}
        existingFloors={existingFloorsForLabDialog}
        onSave={handleSaveLab}
      />
    </div>
  );
}
