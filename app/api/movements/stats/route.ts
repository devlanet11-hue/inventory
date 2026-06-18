// app/api/movements/stats/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/data";
import { InventoryStats, ProductCategory } from "@/types/inventory";

export async function GET() {
  const currentProducts = db.getProducts();

  // Initialize category dictionary with 0 counters
  const categories: ProductCategory[] = ["electronics", "clothing", "food", "furniture", "tools", "stationery", "other"];
  const byCategory = {} as Record<ProductCategory, number>;
  categories.forEach((cat) => {
    byCategory[cat] = 0;
  });

  let totalValue = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;

  currentProducts.forEach((product) => {
    totalValue += product.price * product.quantity;
    
    if (product.quantity === 0) {
      outOfStockCount++;
    }
    if (product.quantity <= product.minStockLevel) {
      lowStockCount++;
    }

    if (product.category in byCategory) {
      byCategory[product.category]++;
    } else {
      byCategory["other"]++;
    }
  });

  // Calculate top 5 items by total value allocation
  const topByValue = [...currentProducts]
    .sort((a, b) => (b.price * b.quantity) - (a.price * a.quantity))
    .slice(0, 5);

  const analyticalPayload: InventoryStats = {
    totalProducts: currentProducts.length,
    totalValue,
    lowStockCount,
    outOfStockCount,
    byCategory,
    topByValue,
  };

  return NextResponse.json(analyticalPayload);
}