// app/page.tsx
"use client";
import React from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import { CategoryDistributionChart } from "@/components/CategoryDistributionChart";
import { LowStockAlert } from "@/components/LowStockAlert";
import { MovementHistoryRow } from "@/components/MovementHistoryRow";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell, // Added this critical missing import
  TableHeader,
  TableHead,
  TableRow,
} from "@/components/ui/table";
import {
  Package,
  DollarSign,
  AlertCircle,
  TrendingDown,
  ClipboardList,
} from "lucide-react";

export default function DashboardPage() {
  const currentProducts = useSelector(
    (state: RootState) => state.products.products,
  );

  const currentMovements = useSelector(
    (state: RootState) => state.movements.movements,
  );

  // 1. Calculate Summary Cards metrics
  let totalValue = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;

  const byCategory = {
    electronics: 0,
    clothing: 0,
    food: 0,
    furniture: 0,
    tools: 0,
    stationery: 0,
    other: 0,
  };

  currentProducts.forEach((p) => {
    totalValue += p.price * p.quantity;
    if (p.quantity === 0) outOfStockCount++;
    if (p.quantity <= p.minStockLevel) lowStockCount++;
    if (p.category in byCategory)
      byCategory[p.category as keyof typeof byCategory]++;
  });

  // 2. Filter list fragments for dashboard limits
  const recentMovementsSlice = currentMovements.slice(0, 5);
  const lowStockProductsSlice = currentProducts
    .filter((p) => p.quantity <= p.minStockLevel)
    .slice(0, 4);

  // Currency utility helper localized for server execution mapping
  const formatServerCentsDisplay = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-slate-900">
          Operations Control Center
        </h1>
        <p className="text-sm text-muted-foreground font-medium">
          Real-time macro dashboard analysis overview ledger indices.
        </p>
      </div>

      {/* 4 Core Summary Cards Grid Layout Section */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-sm border border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Catalog Volume
            </CardTitle>
            <Package className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black">
              {currentProducts.length} Skus
            </div>
            <p className="text-[10px] text-muted-foreground font-semibold mt-1">
              Total individual types registered
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Capital Valuation
            </CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-green-600">
              {formatServerCentsDisplay(totalValue)}
            </div>
            <p className="text-[10px] text-muted-foreground font-semibold mt-1">
              Value aggregate in stock (USD baseline)
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Low Stock Traps
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-amber-600">
              {lowStockCount} Items
            </div>
            <p className="text-[10px] text-muted-foreground font-semibold mt-1">
              Items at or below safety boundaries
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Depleted Deficits
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-destructive">
              {outOfStockCount} Out
            </div>
            <p className="text-[10px] text-muted-foreground font-semibold mt-1">
              Items with zero physical balances remaining
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Charts & Operational Widgets Dual-Layout Structure Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Category distribution mapping column element */}
        <Card className="lg:col-span-1 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-bold">
              Category Allocation
            </CardTitle>
            <CardDescription className="text-xs">
              Count distribution grouping profile metrics matrix.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryDistributionChart byCategory={byCategory} />
          </CardContent>
        </Card>

        {/* Priority critical alerts overview stream block */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-500" /> Critical Risk
              Dispatch Indicators
            </h3>
          </div>

          <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
            {lowStockProductsSlice.length === 0 ? (
              <div className="text-xs italic text-muted-foreground p-8 bg-white border rounded-xl text-center">
                Excellent. No inventory risk warnings registered across catalog
                units.
              </div>
            ) : (
              lowStockProductsSlice.map((prod) => (
                <LowStockAlert key={prod.id} product={prod} />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Historical Logs Data Activity Audit Ledger Table Layout Grid */}
      <Card className="shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-blue-500" /> Recent
              Operations Ledger Feed
            </CardTitle>
            <CardDescription className="text-xs">
              Last 5 stock changes logged across categories.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0 border-t">
          <Table>
            <TableHeader className="bg-muted/40 text-xs font-bold">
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
              {recentMovementsSlice.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center text-xs text-muted-foreground italic py-10"
                  >
                    No historic transaction movements recorded inside data
                    arrays.
                  </TableCell>
                </TableRow>
              ) : (
                recentMovementsSlice.map((move) => {
                  const correlatedProduct = currentProducts.find(
                    (p) => p.id === move.productId,
                  );
                  return (
                    <MovementHistoryRow
                      key={move.id}
                      movement={move}
                      productName={
                        correlatedProduct
                          ? correlatedProduct.name
                          : "Unknown Item Sku"
                      }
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
