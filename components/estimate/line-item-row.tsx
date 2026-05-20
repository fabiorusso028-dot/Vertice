"use client";

import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Activity, EstimateItemRow } from "@/lib/types/database";

type LineItemRowProps = {
  item: EstimateItemRow;
  activity?: Activity;
  currency: string;
  onUpdateQuantity: (item: EstimateItemRow, quantity: number) => void;
  onDelete: (itemId: string) => void;
};

export function LineItemRow({
  item,
  activity,
  currency,
  onUpdateQuantity,
  onDelete,
}: LineItemRowProps) {
  return (
    <tr className="border-b last:border-0">
      <td className="px-3 py-2">
        <p className="font-medium">{activity?.name ?? "Linha manual"}</p>
        <p className="text-xs text-muted-foreground">{activity?.code}</p>
        {item.manual_override ? (
          <p className="text-xs text-amber-700 dark:text-amber-400">Valor manual na linha</p>
        ) : null}
      </td>
      <td className="px-3 py-2 text-right">
        <Input
          type="number"
          min="0.0001"
          step="0.01"
          className="ml-auto h-8 w-20 text-right"
          defaultValue={item.quantity}
          onBlur={(e) => onUpdateQuantity(item, Number(e.target.value))}
        />
      </td>
      <td className="px-3 py-2 text-right tabular-nums">
        {Number(item.line_total).toFixed(2)} {currency}
      </td>
      <td className="px-3 py-2 text-right">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onDelete(item.id)}
          aria-label="Remover"
        >
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </td>
    </tr>
  );
}
