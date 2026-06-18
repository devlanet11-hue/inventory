// app/api/products/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/data";
import { ProductCategory } from "@/types/inventory";

// GET /api/products - Supports filtering & sorting
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  
  const category = searchParams.get("category");
  const search = searchParams.get("search")?.toLowerCase();
  const lowStock = searchParams.get("lowStock") === "true";

  let results = [...db.getProducts()];

  // Apply Filters
  if (category && category !== "all") {
    results = results.filter((p) => p.category === category);
  }

  if (search) {
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.sku.toLowerCase().includes(search)
    );
  }

  if (lowStock) {
    results = results.filter((p) => p.quantity <= p.minStockLevel);
  }

  // Default sorting: name ascending
  results.sort((a, b) => a.name.localeCompare(b.name));

  return NextResponse.json(results);
}

// POST /api/products - Create a new item with validation
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, sku, category, description, price, costPrice, quantity, minStockLevel, unit, supplier, imageUrl } = body;

    // Strict Validations
    if (!name || name.trim().length < 2) {
      return NextResponse.json({ error: "Name must be at least 2 characters long." }, { status: 400 });
    }

    const allProducts = db.getProducts();
    const skuExists = allProducts.some((p) => p.sku.toUpperCase() === sku?.toUpperCase());
    if (skuExists) {
      return NextResponse.json({ error: "SKU must be unique across all inventory." }, { status: 400 });
    }

    if (typeof price !== "number" || price <= 0 || typeof costPrice !== "number" || costPrice <= 0) {
      return NextResponse.json({ error: "Price and Cost Price must be positive integers in cents." }, { status: 400 });
    }

    if (typeof quantity !== "number" || quantity < 0 || typeof minStockLevel !== "number" || minStockLevel < 0) {
      return NextResponse.json({ error: "Quantity and Min Stock Level cannot be negative numbers." }, { status: 400 });
    }

    const timestamp = new Date().toISOString();
    const newProduct = {
      id: crypto.randomUUID(),
      name,
      sku: sku.toUpperCase(),
      category: category as ProductCategory,
      description: description || "",
      price,
      costPrice,
      quantity,
      minStockLevel,
      unit,
      supplier,
      imageUrl,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    db.addProduct(newProduct);
    return NextResponse.json(newProduct, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Invalid JSON body provided." }, { status: 400 });
  }
}