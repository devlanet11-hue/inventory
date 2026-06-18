// components/StockMovementForm.tsx
"use client";

import React from "react";
import { Product } from "@/types/inventory";
import { useStockMovement } from "@/hooks/useStockMovement";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, ArrowUpRight, ArrowDownLeft } from "lucide-react";

interface StockMovementFormProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export function StockMovementForm({ product, isOpen, onClose }: StockMovementFormProps) {
  const {
    movementType,
    setMovementType,
    quantity,
    setQuantity,
    note,
    setNote,
    canSubmit,
    submit,
    isSubmitting,
    error,
    projectedStockLevel,
  } = useStockMovement(product.id, product.quantity);

  const handleActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submit(() => {
      onClose();
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Log Stock Movement</DialogTitle>
          <DialogDescription>
            Adjust stock metrics tracking for <strong>{product.name}</strong> ({product.sku}).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleActionSubmit} className="space-y-4 py-2">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label>Transaction Operation Type</Label>
            <div className="grid grid-cols-4 gap-1 bg-muted p-1 rounded-md text-xs font-medium">
              {[
                { id: "restock", label: "Restock" },
                { id: "sale", label: "Sale" },
                { id: "adjustment", label: "Adjust" },
                { id: "return", label: "Return" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMovementType(t.id as any)}
                  className={`py-1.5 rounded-sm transition-all capitalize ${
                    movementType === t.id
                      ? "bg-background shadow-sm font-semibold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity Value ({product.unit})</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              value={quantity || ""}
              onChange={(e) => setQuantity(Math.abs(parseInt(e.target.value, 10) || 0))}
              placeholder="Enter numerical amount..."
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Transaction Note / Reference</Label>
            <Input
              id="note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Supplier receipt #512"
            />
          </div>

          {/* Real-time status preview panel matching layout constraint rules */}
          <div className="rounded-lg bg-muted/60 p-3 text-xs space-y-2 border">
            <div className="flex justify-between font-medium">
              <span className="text-muted-foreground">Current Level:</span>
              <span>{product.quantity} {product.unit}</span>
            </div>
            <div className="flex justify-between items-center border-t pt-2 font-bold text-sm">
              <span className="text-muted-foreground text-xs font-normal">Projected Balance:</span>
              <span className={projectedStockLevel < product.quantity ? "text-destructive" : "text-green-600"}>
                {product.quantity} → {projectedStockLevel} {product.unit}
              </span>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={!canSubmit || isSubmitting} className="min-w-[100px]">
              {isSubmitting ? "Processing..." : "Commit Change"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}