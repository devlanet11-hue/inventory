// app/add/page.tsx
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { PackagePlus, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store";
import { createProduct } from "@/store/productSlice";
import type { ProductCategory } from "@/types/inventory";

export default function AddProductPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form Field State Mapping Matrices
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    sku: string;
    category: ProductCategory;
    priceInput: string;
    costPriceInput: string;
    quantity: number;
    minStockLevel: number;
    unit: string;
    supplier: string;
  }>({
    name: "",
    description: "",
    sku: "",
    category: "electronics",
    priceInput: "",
    costPriceInput: "",
    quantity: 0,
    minStockLevel: 5,
    unit: "pcs",
    supplier: "",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "quantity" || name === "minStockLevel"
          ? parseInt(value) || 0
          : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const numericalPrice = parseFloat(formData.priceInput);
    const numericalCostPrice = parseFloat(formData.costPriceInput);

    if (
      isNaN(numericalPrice) ||
      numericalPrice <= 0 ||
      isNaN(numericalCostPrice) ||
      numericalCostPrice <= 0
    ) {
      setError(
        "Please provide a valid product unit price and wholesale cost price.",
      );
      setIsSubmitting(false);
      return;
    }

    const submissionPayload = {
      name: formData.name,
      description: formData.description,
      sku: formData.sku,
      category: formData.category,
      price: Math.round(numericalPrice * 100), // e.g. 150.00 -> 15000 cents
      costPrice: Math.round(numericalCostPrice * 100), // e.g. 75.00 -> 7500 cents (FIX)
      quantity: formData.quantity,
      minStockLevel: formData.minStockLevel,
      unit: formData.unit || "pcs",
      supplier: formData.supplier || "Generic Supplier",
    };

    try {
      await dispatch(createProduct(submissionPayload)).unwrap();

      router.push("/products");
    } catch (err: any) {
      setError(
        err?.message || "An unexpected network execution anomaly occurred.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-2">
        <Link href="/products">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            Provision Inventory Asset
          </h1>
          <p className="text-xs text-muted-foreground font-semibold">
            Register catalog indices parameters.
          </p>
        </div>
      </div>

      <Card className="shadow-sm border border-slate-200">
        <CardHeader>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <PackagePlus className="h-4 w-4 text-blue-500" /> Stock
            Specification Blueprint
          </CardTitle>
          <CardDescription className="text-xs">
            Provide the master identifier metrics to declare the incoming
            catalog structural asset item.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-xs font-bold border border-destructive/20">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-bold text-slate-700">
                  Display Nomenclature Name
                </label>
                <Input
                  name="name"
                  required
                  placeholder="e.g. Premium Mechanical Keyboard"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-bold text-slate-700">
                  Description
                </label>

                <Input
                  name="description"
                  placeholder="Product description..."
                  value={formData.description}
                  onChange={handleInputChange}
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Unique SKU Designation Code
                </label>
                <Input
                  name="sku"
                  required
                  placeholder="e.g. KEY-MECH-001"
                  value={formData.sku}
                  onChange={handleInputChange}
                  className="text-xs h-9 uppercase"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Structural Category Allocation
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-input bg-background px-3 h-9 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="electronics">Electronics</option>
                  <option value="clothing">Clothing</option>
                  <option value="food">Food</option>
                  <option value="furniture">Furniture</option>
                  <option value="tools">Tools</option>
                  <option value="stationery">Stationery</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* FIX: Wholesale Cost Price Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Unit Wholesale Cost Price (USD)
                </label>
                <Input
                  name="costPriceInput"
                  required
                  type="number"
                  step="0.01"
                  placeholder="e.g. 75.00"
                  value={formData.costPriceInput}
                  onChange={handleInputChange}
                  className="text-xs h-9"
                />
              </div>

              {/* Retail Customer Selling Price Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Unit Retail Selling Price (USD)
                </label>
                <Input
                  name="priceInput"
                  required
                  type="number"
                  step="0.01"
                  placeholder="e.g. 150.00"
                  value={formData.priceInput}
                  onChange={handleInputChange}
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Initial Ingestion Physical Quantity
                </label>
                <Input
                  name="quantity"
                  required
                  type="number"
                  min="0"
                  placeholder="0"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Min Safety Stock Level Boundary
                </label>
                <Input
                  name="minStockLevel"
                  required
                  type="number"
                  min="1"
                  placeholder="5"
                  value={formData.minStockLevel}
                  onChange={handleInputChange}
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Supplier Name
                </label>
                <Input
                  name="supplier"
                  placeholder="e.g. Keychron Inc."
                  value={formData.supplier}
                  onChange={handleInputChange}
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Measurement Unit
                </label>
                <Input
                  name="unit"
                  placeholder="pcs"
                  value={formData.unit}
                  onChange={handleInputChange}
                  className="text-xs h-9"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Link href="/products">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-xs font-bold"
                >
                  Cancel
                </Button>
              </Link>
              <Button
                type="submit"
                size="sm"
                className="text-xs font-bold gap-1.5"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Compiling
                    Engine Entry...
                  </>
                ) : (
                  "Commit Inventory Unit"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
