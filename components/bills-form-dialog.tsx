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
import { Separator } from "@/components/ui/separator";
import { formatRsd } from "@/lib/format";
import { normalizeBillsToTotal, sumBills } from "@/lib/normalize-bills";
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
  const initialTotal = sumBills(bills);
  const [totalDue, setTotalDue] = React.useState(() => String(initialTotal));
  const [electricity, setElectricity] = React.useState(() => String(bills.electricity));
  const [water, setWater] = React.useState(() => String(bills.water));
  const [heating, setHeating] = React.useState(() => String(bills.heating));

  const draftParts: MonthlyBills = {
    electricity: parseAmount(electricity),
    water: parseAmount(water),
    heating: parseAmount(heating),
  };
  const draftTotal = parseAmount(totalDue);
  const lineSum = sumBills(draftParts);
  const preview = normalizeBillsToTotal(draftTotal, draftParts);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave(normalizeBillsToTotal(draftTotal, draftParts));
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Ukupna uplata zgrade</DialogTitle>
            <DialogDescription>
              Unesite <strong>punu sumu</strong> koju plaćate zajedno (struja + voda + grejanje). Ta suma se
              automatski deli na laboratorije po spratovima. Stavke ispod su opcione — ako se razlikuju od zbira,
              biće <strong>proporcionalno skalirane</strong> da odgovaraju ukupnoj uplati.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="bill-total" className="text-base">
                Ukupna uplata — za sva tri (RSD)
              </Label>
              <Input
                id="bill-total"
                inputMode="decimal"
                className="text-lg font-semibold"
                value={totalDue}
                onChange={(e) => setTotalDue(e.target.value)}
                placeholder="npr. 265000"
                autoComplete="off"
              />
              <p className="text-xs text-muted-foreground">
                Ovo je iznos koji se raspodeljuje na spratove (prema m² i broju radnika).
              </p>
            </div>

            <Separator />

            <div className="space-y-2">
              <p className="text-sm font-medium">Stavke sa računa (opciono)</p>
              <p className="text-xs text-muted-foreground">
                Ako na računu imate pojedinačne iznose, unesite ih radi pregleda. Zbir stavki:{" "}
                <span className="font-medium text-foreground">{formatRsd(lineSum)}</span>
                {draftTotal > 0 && lineSum > 0 && Math.abs(lineSum - draftTotal) > 0.01 ? (
                  <span> — biće skalirano na {formatRsd(draftTotal)}.</span>
                ) : null}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="grid gap-2">
                <Label htmlFor="bill-electricity">Struja</Label>
                <Input
                  id="bill-electricity"
                  inputMode="decimal"
                  value={electricity}
                  onChange={(e) => setElectricity(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="bill-water">Voda</Label>
                <Input
                  id="bill-water"
                  inputMode="decimal"
                  value={water}
                  onChange={(e) => setWater(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="bill-heating">Grejanje</Label>
                <Input
                  id="bill-heating"
                  inputMode="decimal"
                  value={heating}
                  onChange={(e) => setHeating(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="rounded-lg border bg-muted/50 p-3 text-sm">
              <p className="font-medium text-foreground">Pregled posle skaliranja</p>
              <ul className="mt-2 grid gap-1 text-xs text-muted-foreground sm:grid-cols-3">
                <li>Struja: {formatRsd(preview.electricity)}</li>
                <li>Voda: {formatRsd(preview.water)}</li>
                <li>Grejanje: {formatRsd(preview.heating)}</li>
              </ul>
              <p className="mt-2 text-xs font-medium text-foreground">
                Zbir: {formatRsd(sumBills(preview))} {Math.abs(sumBills(preview) - draftTotal) < 0.02 ? "✓" : ""}
              </p>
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
