// app/alerts/page.tsx
"use client";

import React, { useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store";
import { useWarehouse } from "@/context/WarehouseContext";
import { LowStockAlert } from "@/components/LowStockAlert";
import { fetchProducts } from "@/store/productSlice";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

export default function OperationalAlertsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const products = useSelector((state: RootState) => state.products.products);
  const { lowStockThresholdOverride } = useWarehouse();

  // Segment items into clean categories based on current stock levels
  const { outOfStockList, lowStockList } = useMemo(() => {
    const outOfStockList: typeof products = [];
    const lowStockList: typeof products = [];

    products.forEach((p) => {
      const effectiveMinStock = lowStockThresholdOverride !== null ? lowStockThresholdOverride : p.minStockLevel;
      if (p.quantity === 0) {
        outOfStockList.push(p);
      } else if (p.quantity <= effectiveMinStock) {
        lowStockList.push(p);
      }
    });

    return { outOfStockList, lowStockList };
  }, [products, lowStockThresholdOverride]);

  const totalRisksActive = outOfStockList.length + lowStockList.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <AlertTriangle className="h-6 w-6 text-destructive" /> Real-Time Operational Risk Board
        </h1>
        <p className="text-xs text-muted-foreground font-semibold">Active replenishment demand matrices filtered by safety indices.</p>
      </div>

      {totalRisksActive === 0 ? (
        <Card className="border-green-200 bg-green-50/30 p-8 rounded-2xl text-center shadow-sm">
          <CardContent className="pt-6 space-y-3">
            <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto animate-bounce" />
            <h3 className="font-extrabold text-lg text-green-900">All Systems Functional</h3>
            <p className="text-xs text-green-700/80 max-w-sm mx-auto font-medium">
              Every tracking unit balance matches or exceeds standard safety thresholds. No replenishment logs required.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Out of Stock Section */}
          {outOfStockList.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-black tracking-wider uppercase text-destructive flex items-center gap-1.5">
                ● Critical Depleted Outages ({outOfStockList.length})
              </h3>
              <div className="grid gap-2">
                {outOfStockList.map((prod) => (
                  <LowStockAlert key={prod.id} product={prod} onRestockSuccess={() => dispatch(fetchProducts())} />
                ))}
              </div>
            </div>
          )}

          {/* Low Stock Threshold Infringements Section */}
          {lowStockList.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-black tracking-wider uppercase text-amber-600 flex items-center gap-1.5">
                ▲ Safety Threshold Warnings ({lowStockList.length})
              </h3>
              <div className="grid gap-2">
                {lowStockList.map((prod) => (
                  <LowStockAlert key={prod.id} product={prod} onRestockSuccess={() => dispatch(fetchProducts())} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}