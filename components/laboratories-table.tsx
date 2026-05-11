"use client";

import { Pencil } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatNumber, formatRsd } from "@/lib/format";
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
      return String(f);
  }
}

export function LaboratoriesTable({
  labs,
  breakdownById,
  onEdit,
}: {
  labs: Laboratory[];
  breakdownById: Map<string, LabCostBreakdown>;
  onEdit: (lab: Laboratory) => void;
}) {
  if (labs.length === 0) {
    return (
      <div className="rounded-xl border border-dashed bg-muted/30 p-8 text-center text-sm text-muted-foreground">
        Nema unetih laboratorija. Dodajte do tri laboratorije (po jedna po spratu).
      </div>
    );
  }

  const sorted = [...labs].sort((a, b) => a.floor - b.floor);

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="min-w-[100px]">Sprat</TableHead>
            <TableHead className="min-w-[140px]">Laboratorija</TableHead>
            <TableHead className="text-right">m²</TableHead>
            <TableHead className="text-right">Radnici</TableHead>
            <TableHead className="text-right font-semibold">Ukupno za uplatu</TableHead>
            <TableHead className="text-right hidden md:table-cell">Struja</TableHead>
            <TableHead className="text-right hidden md:table-cell">Voda</TableHead>
            <TableHead className="text-right hidden lg:table-cell">Grejanje</TableHead>
            <TableHead className="w-[72px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((lab) => {
            const b = breakdownById.get(lab.id);
            const e = b ? roundMoney(b.electricity) : 0;
            const w = b ? roundMoney(b.water) : 0;
            const h = b ? roundMoney(b.heating) : 0;
            const t = b ? roundMoney(b.total) : 0;
            return (
              <TableRow key={lab.id}>
                <TableCell>
                  <Badge variant="secondary">{floorLabel(lab.floor)}</Badge>
                </TableCell>
                <TableCell className="font-medium">{lab.name}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(lab.areaSqm)}</TableCell>
                <TableCell className="text-right tabular-nums">{lab.employeeCount}</TableCell>
                <TableCell className="text-right text-base font-semibold tabular-nums">{formatRsd(t)}</TableCell>
                <TableCell className="text-right tabular-nums text-amber-700 dark:text-amber-300 hidden md:table-cell">
                  {formatRsd(e)}
                </TableCell>
                <TableCell className="text-right tabular-nums text-sky-700 dark:text-sky-300 hidden md:table-cell">
                  {formatRsd(w)}
                </TableCell>
                <TableCell className="text-right tabular-nums text-orange-700 dark:text-orange-300 hidden lg:table-cell">
                  {formatRsd(h)}
                </TableCell>
                <TableCell>
                  <Button type="button" variant="ghost" size="icon" onClick={() => onEdit(lab)} aria-label="Izmeni">
                    <Pencil className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <p className="border-t px-3 py-2 text-xs text-muted-foreground md:hidden">
        Na širem ekranu vide se i kolone za struju, vodu i grejanje.
      </p>
    </div>
  );
}
