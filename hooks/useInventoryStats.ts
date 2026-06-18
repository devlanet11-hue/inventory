// hooks/useInventoryStats.ts
import { useMemo } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import { useWarehouse } from "@/context/WarehouseContext";
import { InventoryStats, ProductCategory, Product } from "@/types/inventory";

export function useInventoryStats(): InventoryStats {
  const products = useSelector((state: RootState) => state.products.products);
  const { lowStockThresholdOverride } = useWarehouse();

  return useMemo(() => {
    const categories: ProductCategory[] = ["electronics", "clothing", "food", "furniture", "tools", "stationery", "other"];
    const byCategory = {} as Record<ProductCategory, number>;
    categories.forEach((cat) => { byCategory[cat] = 0; });

    let totalValue = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    products.forEach((product) => {
      // Metric Accumulation
      totalValue += product.price * product.quantity;
      
      if (product.quantity === 0) {
        outOfStockCount++;
      }

      // Check threshold: Use global override if set, otherwise use per-product limit
      const targetThreshold = lowStockThresholdOverride !== null ? lowStockThresholdOverride : product.minStockLevel;
      if (product.quantity <= targetThreshold) {
        lowStockCount++;
      }

      // Categorization grouping
      if (product.category in byCategory) {
        byCategory[product.category]++;
      } else {
        byCategory["other"]++;
      }
    });

    // Top 5 products by absolute value allocation
    const topByValue = [...products]
      .sort((a, b) => (b.price * b.quantity) - (a.price * a.quantity))
      .slice(0, 5);

    return {
      totalProducts: products.length,
      totalValue,
      lowStockCount,
      outOfStockCount,
      byCategory,
      topByValue,
    };
  }, [products, lowStockThresholdOverride]);
}