"use client";

import { Droplets, Flame, Layers, Zap } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRsd } from "@/lib/format";
import type { MonthlyBills } from "@/types/laboratory";

const items = [
  { key: "electricity" as const, label: "Struja", icon: Zap, accent: "text-amber-600 dark:text-amber-400" },
  { key: "water" as const, label: "Voda", icon: Droplets, accent: "text-sky-600 dark:text-sky-400" },
  { key: "heating" as const, label: "Grejanje", icon: Flame, accent: "text-orange-600 dark:text-orange-400" },
] satisfies { key: keyof MonthlyBills; label: string; icon: typeof Zap; accent: string }[];

export function BillsSummaryCards({
  bills,
  total,
  onEdit,
}: {
  bills: MonthlyBills;
  total: number;
  onEdit: () => void;
}) {
  return (
    <div className="space-y-4">
      <Card className="border-primary/40 bg-primary/5">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-2">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" aria-hidden />
            <CardTitle className="text-base font-semibold">Ukupna uplata (struja + voda + grejanje)</CardTitle>
          </div>
          <button
            type="button"
            onClick={onEdit}
            className="text-sm font-medium text-primary hover:underline"
          >
            Unesi / izmeni
          </button>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">{formatRsd(total)}</p>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Ovo je iznos koji delite po spratovima. Možete uneti samo ovu sumu — stavke ispod se mogu automatski
            uskladiti ili podeliti ravnomerno.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {items.map(({ key, label, icon: Icon, accent }) => (
          <Card key={key} className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className={`h-4 w-4 ${accent}`} aria-hidden />
            </CardHeader>
            <CardContent>
              <p className="text-xl font-semibold tracking-tight tabular-nums">{formatRsd(bills[key])}</p>
              <p className="text-xs text-muted-foreground">Deo ukupne uplate</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
