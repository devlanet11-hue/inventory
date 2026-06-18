// components/LowStockAlert.tsx
"use client";

import React, { useState } from "react";
import { Product } from "@/types/inventory";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, RotateCcw } from "lucide-react";
import { StockMovementForm } from "./StockMovementForm";

interface LowStockAlertProps {
  product: Product;
  onRestockSuccess?: () => void; // FIX: Made optional with a question mark
  className?: string;
}

export function LowStockAlert({ product, onRestockSuccess, className }: LowStockAlertProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isOutOfStock = product.quantity === 0;

  return (
    <>
      <div
        className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl border bg-card text-card-foreground shadow-sm gap-4 transition-all ${
          isOutOfStock 
            ? "border-destructive/60 bg-destructive/5" 
            : "border-amber-500/40 bg-amber-500/5"
        } ${className}`}
      >
        <div className="flex gap-3 items-start">
          <div className={`p-2 rounded-lg mt-0.5 ${isOutOfStock ? "bg-destructive/10 text-destructive" : "text-amber-600 bg-amber-500/10"}`}>
            <AlertCircle className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-bold text-sm tracking-tight leading-none text-foreground">{product.name}</h4>
              <Badge variant={isOutOfStock ? "destructive" : "warning" as any} className={`text-[10px] uppercase font-extrabold px-1.5 py-0 ${!isOutOfStock && "bg-amber-500 text-white hover:bg-amber-600"}`}>
                {isOutOfStock ? "OUT OF STOCK" : "LOW STOCK"}
              </Badge>
            </div>
            <p className="text-xs font-mono text-muted-foreground">{product.sku} • Supplier: {product.supplier || "N/A"}</p>
            <p className="text-xs text-muted-foreground">
              Current: <strong className={isOutOfStock ? "text-destructive font-black" : "text-amber-700"}>{product.quantity}</strong> / Threshold Min: {product.minStockLevel} {product.unit}
            </p>
          </div>
        </div>

        <Button
          size="sm"
          variant={isOutOfStock ? "destructive" : "outline"}
          onClick={() => setIsModalOpen(true)}
          className="gap-1.5 font-semibold text-xs ml-auto sm:ml-0"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Restock Now
        </Button>
      </div>

      <StockMovementForm 
        product={product} 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          // FIX: Add a conditional safety check before executing the optional callback
          if (onRestockSuccess) {
            onRestockSuccess();
          }
        }} 
      />
    </>
  );
}