// app/movements/page.tsx
"use client";

import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store";
import { fetchMovements } from "@/store/movementSlice";
import { MovementHistoryRow } from "@/components/MovementHistoryRow";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableHeader, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { History, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalMovementsLedgerPage() {
  const dispatch = useDispatch<AppDispatch>();
  const movements = useSelector((state: RootState) => state.movements.movements);
  const products = useSelector((state: RootState) => state.products.products);
  const loadingStatus = useSelector((state: RootState) => state.movements.status);

  useEffect(() => {
    dispatch(fetchMovements());
  }, [dispatch]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Stock Movement Audit Feed</h1>
          <p className="text-xs text-muted-foreground font-semibold">Historical verification ledger arrays cataloging all structural mutations.</p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => dispatch(fetchMovements())}
          disabled={loadingStatus === "loading"}
          className="gap-1.5 text-xs font-bold"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loadingStatus === "loading" && "animate-spin"}`} /> Sync Ledger
        </Button>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="bg-slate-50/50">
          <CardTitle className="text-sm font-bold flex items-center gap-2"><History className="h-4 w-4 text-slate-500" /> Transaction Ledger Audit Matrix</CardTitle>
          <CardDescription className="text-xs">Immutable sequence arrays sorted descending by performance intervals.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/40 font-bold text-xs">
              <TableRow>
                <TableHead>Target Sku Details</TableHead>
                <TableHead>Action Type</TableHead>
                <TableHead className="text-right">Delta Delta</TableHead>
                <TableHead className="text-center">Interval Shift</TableHead>
                <TableHead>Operation Reference Note</TableHead>
                <TableHead className="text-right">Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {movements.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-xs text-muted-foreground italic py-16">
                    No historic transaction operations logged inside memory.
                  </TableCell>
                </TableRow>
              ) : (
                movements.map((move) => {
                  const correlatedProduct = products.find((p) => p.id === move.productId);
                  return (
                    <MovementHistoryRow
                      key={move.id}
                      movement={move}
                      productName={correlatedProduct ? correlatedProduct.name : "Purged / Orphaned SKU Matrix"}
                    />
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}