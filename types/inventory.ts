// types/inventory.ts

export type ProductCategory =
  | "electronics"
  | "clothing"
  | "food"
  | "furniture"
  | "tools"
  | "stationery"
  | "other";

export type StockMovementType = "restock" | "sale" | "adjustment" | "return";

export interface Product {
  id: string;
  name: string;
  sku: string; // Stock Keeping Unit, e.g., "ELEC-001"
  category: ProductCategory;
  description: string;
  price: number; // Stored in cents (e.g., $10.00 is 1000)
  costPrice: number; // Stored in cents
  quantity: number; // Current stock level
  minStockLevel: number; // Alert threshold
  unit: string; // e.g., "pcs", "kg", "liters"
  supplier?: string;
  imageUrl?: string;
  createdAt: string; // ISO Timestamp
  updatedAt: string; // ISO Timestamp
}

export interface StockMovement {
  id: string;
  productId: string;
  type: StockMovementType;
  quantity: number; // Always positive; direction implied by the movement type
  previousQuantity: number;
  newQuantity: number;
  note?: string;
  performedAt: string; // ISO Timestamp
}

export interface InventoryFilters {
  category: ProductCategory | "all";
  search: string;
  lowStockOnly: boolean;
  minPrice: number | null;
  maxPrice: number | null;
}

export interface InventoryStats {
  totalProducts: number;
  totalValue: number; // Sum of (price * quantity) in cents
  lowStockCount: number; // Products where quantity <= minStockLevel
  outOfStockCount: number; // Products where quantity === 0
  byCategory: Record<ProductCategory, number>; // Product count per category
  topByValue: Product[]; // Top 5 products by total value (price * quantity)
}