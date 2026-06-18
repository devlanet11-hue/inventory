// app/api/products/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/data";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/products/[id]
export async function GET(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const product = db.getProducts().find((p) => p.id === id);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json(product);
}

// PUT /api/products/[id]
export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  try {
    const body = await request.json();
    const updated = db.updateProduct(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Product not found to update." }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: "Invalid body schema" }, { status: 400 });
  }
}

// DELETE /api/products/[id]
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const success = db.deleteProduct(id);
  if (!success) {
    return NextResponse.json({ error: "Product not found to delete." }, { status: 404 });
  }
  return NextResponse.json({ message: "Product and associated movements deleted successfully." });
}