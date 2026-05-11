"use client";

import { Building2 } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRsd } from "@/lib/format";
import { roundMoney } from "@/lib/cost-allocation";
import type { Floor, LabCostBreakdown, Laboratory } from "@/types/laboratory";

function floorLabel(f: Floor): string {
  switch (f) {
    case 1:
      return "1. sprat";
    case 2:
      return "2. sprat";
    case 3:
      return "3. sprat";
    default:
      return `${f}. sprat`;
  }
}

export function FloorPaymentCards({
  labs,
  breakdownById,
  grandTotal,
}: {
  labs: Laboratory[];
  breakdownById: Map<string, LabCostBreakdown>;
  grandTotal: number;
}) {
  const sorted = [...labs].sort((a, b) => a.floor - b.floor);
  const byFloor = sorted.map((lab) => {
    const b = breakdownById.get(lab.id);
    const pay = b ? roundMoney(b.total) : 0;
    const share = grandTotal > 0 ? (pay / grandTotal) * 100 : 0;
    return { lab, pay, share };
  });

  if (byFloor.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {byFloor.map(({ lab, pay, share }) => (
          <Card key={lab.id} className="relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-primary/70" aria-hidden />
            <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {floorLabel(lab.floor)}
                </p>
                <CardTitle className="mt-1 text-base font-semibold leading-snug">{lab.name}</CardTitle>
              </div>
              <Building2 className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
            </CardHeader>
            <CardContent className="space-y-1">
              <p className="text-2xl font-bold tabular-nums tracking-tight">{formatRsd(pay)}</p>
              <p className="text-xs text-muted-foreground">
                {grandTotal > 0 ? (
                  <>
                    Oko <span className="font-medium text-foreground">{share.toFixed(1)}%</span> od zbira sa računa
                  </>
                ) : (
                  "Unesite stavke sa računa da biste videli udeo."
                )}
              </p>
            </CardContent>
          </Card>
        ))}
    </div>
  );
}
