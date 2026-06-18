// app/api/movements/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/data";
import { StockMovementType } from "@/types/inventory";

// GET /api/movements
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");
  const type = searchParams.get("type");
  const limitStr = searchParams.get("limit");

  let log = [...db.getMovements()];

  if (productId) log = log.filter((m) => m.productId === productId);
  if (type) log = log.filter((m) => m.type === type);

  // Default sorted by performedAt descending via data layer, apply limit if provided
  if (limitStr) {
    const limit = parseInt(limitStr, 10);
    if (!isNaN(limit)) log = log.slice(0, limit);
  }

  return NextResponse.json(log);
}

// POST /api/movements - Transaction handling stock adjustments
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, type, quantity, note } = body as {
      productId: string;
      type: StockMovementType;
      quantity: number;
      note?: string;
    };

    const product = db.getProducts().find((p) => p.id === productId);
    if (!product) {
      return NextResponse.json({ error: "Target product does not exist." }, { status: 404 });
    }

    if (typeof quantity !== "number" || quantity <= 0) {
      return NextResponse.json({ error: "Movement quantity must be a positive non-zero integer." }, { status: 400 });
    }

    const previousQuantity = product.quantity;
    let newQuantity = previousQuantity;

    // Determine direction arithmetic based on operation type
    if (type === "restock" || type === "return") {
      newQuantity += quantity;
    } else if (type === "sale" || type === "adjustment") {
      newQuantity -= quantity;
      // Guardrail constraint check
      if (newQuantity < 0) {
        return NextResponse.json({ error: "Transaction rejected. Stock level cannot drop below 0." }, { status: 400 });
      }
    } else {
      return NextResponse.json({ error: "Invalid movement type requested." }, { status: 400 });
    }

    // Atomic application update
    db.updateProduct(productId, { quantity: newQuantity });

    const movementLog = db.addMovement({
      id: crypto.randomUUID(),
      productId,
      type,
      quantity,
      previousQuantity,
      newQuantity,
      note: note || "",
      performedAt: new Date().toISOString(),
    });

    return NextResponse.json(movementLog, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Failed to log movement." }, { status: 400 });
  }
}