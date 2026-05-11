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
import { formatRsd } from "@/lib/format";
import { sumBills } from "@/lib/normalize-bills";
import type { MonthlyBills } from "@/types/laboratory";

function parseAmount(raw: string): number {
  const n = Number(String(raw).replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function BillsFormDialog({
  open,
  onOpenChange,
  bills,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bills: MonthlyBills;
  onSave: (next: MonthlyBills) => void;
}) {
  const [electricity, setElectricity] = React.useState(() => String(bills.electricity));
  const [water, setWater] = React.useState(() => String(bills.water));
  const [heating, setHeating] = React.useState(() => String(bills.heating));

  const draft: MonthlyBills = {
    electricity: parseAmount(electricity),
    water: parseAmount(water),
    heating: parseAmount(heating),
  };
  const lineSum = sumBills(draft);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave(draft);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Stavke sa računa</DialogTitle>
            <DialogDescription>
              Unesite iznose tačno kako stoje na računu (struja, voda, grejanje). <strong>Ukupno</strong> se samo
              sabira — ne unosite ga posebno. Taj zbir se deli na spratove prema kvadraturi i broju radnika.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="grid gap-2">
                <Label htmlFor="bill-electricity">Struja (RSD)</Label>
                <Input
                  id="bill-electricity"
                  inputMode="decimal"
                  value={electricity}
                  onChange={(e) => setElectricity(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="bill-water">Voda (RSD)</Label>
                <Input
                  id="bill-water"
                  inputMode="decimal"
                  value={water}
                  onChange={(e) => setWater(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="bill-heating">Grejanje (RSD)</Label>
                <Input
                  id="bill-heating"
                  inputMode="decimal"
                  value={heating}
                  onChange={(e) => setHeating(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="rounded-lg border bg-muted/50 p-4">
              <p className="text-sm text-muted-foreground">Ukupno (automatski)</p>
              <p className="text-2xl font-bold tabular-nums tracking-tight">{formatRsd(lineSum)}</p>
              <p className="mt-1 text-xs text-muted-foreground">Struja + voda + grejanje — ovaj zbir ide u obračun.</p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Otkaži
            </Button>
            <Button type="submit">Sačuvaj i preračunaj</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
