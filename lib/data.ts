// lib/data.ts
import { Product, StockMovement } from "@/types/inventory";

// In-memory data arrays acting as our database tables
export let products: Product[] = [
  {
    id: "prod-1",
    name: "MacBook Pro 14\"",
    sku: "ELEC-001",
    category: "electronics",
    description: "Apple M3 Pro chip, 16GB Unified Memory, 512GB SSD.",
    price: 199900, // $1,999.00
    costPrice: 160000, // $1,600.00
    quantity: 12,
    minStockLevel: 5,
    unit: "pcs",
    supplier: "Apple Inc.",
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days ago
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "prod-2",
    name: "Ergonomic Office Chair",
    sku: "FURN-001",
    category: "furniture",
    description: "High-back mesh chair with adjustable lumbar support.",
    price: 24900, // $249.00
    costPrice: 12000, // $120.00
    quantity: 2, // Low stock alert trigger!
    minStockLevel: 4,
    unit: "pcs",
    supplier: "Steelcase",
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "prod-3",
    name: "Wireless Mechanical Keyboard",
    sku: "ELEC-002",
    category: "electronics",
    description: "75% layout with hot-swappable linear switches.",
    price: 8900, // $89.00
    costPrice: 4500, // $45.00
    quantity: 0, // Out of stock trigger!
    minStockLevel: 3,
    unit: "pcs",
    supplier: "Keychron",
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "prod-4",
    name: "Waterproof Winter Jacket",
    sku: "CLOT-001",
    category: "clothing",
    description: "Gore-Tex windproof outer shell with thermal lining.",
    price: 15000, // $150.00
    costPrice: 7500, // $75.00
    quantity: 25,
    minStockLevel: 5,
    unit: "pcs",
    supplier: "North Face",
    createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

export let movements: StockMovement[] = [
  {
    id: "move-1",
    productId: "prod-1",
    type: "restock",
    quantity: 10,
    previousQuantity: 2,
    newQuantity: 12,
    note: "Initial bulk batch replenishment",
    performedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "move-2",
    productId: "prod-3",
    type: "sale",
    quantity: 5,
    previousQuantity: 5,
    newQuantity: 0,
    note: "Online order #1024 checkout fulfilled",
    performedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

// Helper functions to mutate arrays mimicking database operations
export const db = {
  getProducts: () => products,
  addProduct: (product: Product) => {
    products.push(product);
    return product;
  },
  updateProduct: (id: string, updatedFields: Partial<Product>) => {
    const index = products.findIndex((p) => p.id === id);
    if (index !== -1) {
      products[index] = { ...products[index], ...updatedFields, updatedAt: new Date().toISOString() };
      return products[index];
    }
    return null;
  },
  deleteProduct: (id: string) => {
    const index = products.findIndex((p) => p.id === id);
    if (index !== -1) {
      products.splice(index, 1);
      // Cascade delete movements associated with product
      db.deleteMovementsByProduct(id);
      return true;
    }
    return false;
  },
  getMovements: () => movements,
  addMovement: (movement: StockMovement) => {
    movements.unshift(movement); // Add to the beginning so it's sorted descending by default
    return movement;
  },
  deleteMovementsByProduct: (productId: string) => {
    // Re-assigning array to clear elements matching productId
    const structuralFilter = movements.filter((m) => m.productId !== productId);
    movements.length = 0;
    movements.push(...structuralFilter);
  }
};