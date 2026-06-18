// app/products/page.tsx
"use client";

import React, { useState, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState, store } from "@/store";
import { AppDispatch } from "@/store";
import { setFilters, clearFilters, deleteProduct, fetchProducts } from "@/store/productSlice";
import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProductCategory } from "@/types/inventory";
import { Search, FilterX, AlertCircle, Plus, Package } from "lucide-react"; // FIX: Added Package here
import Link from "next/link";

export default function ProductsCatalogPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { products, filters } = useSelector((state: RootState) => state.products);
  const [localSearch, setLocalSearch] = useState(filters.search);

  // Computed local client criteria routing evaluation via useMemo mappings
  const processedProductsList = useMemo(() => {
    let list = [...products];

    if (filters.category !== "all") {
      list = list.filter((p) => p.category === filters.category);
    }

    if (filters.search.trim()) {
      const term = filters.search.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term));
    }

    if (filters.lowStockOnly) {
      list = list.filter((p) => p.quantity <= p.minStockLevel);
    }

    return list.sort((a, b) => a.name.localeCompare(b.name));
  }, [products, filters]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(setFilters({ search: localSearch }));
  };

  const handleRemoveItem = async (id: string) => {
    if (confirm("Are you absolutely sure you want to permanently purge this SKU index? All tracking histories will cascade vanish.")) {
      await dispatch(deleteProduct(id));
    }
  };

  const categories: (ProductCategory | "all")[] = ["all", "electronics", "clothing", "food", "furniture", "tools", "stationery", "other"];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Master Products Catalog</h1>
          <p className="text-xs text-muted-foreground font-semibold">Live view matrix index filters.</p>
        </div>
        <Link href="/add">
          <Button size="sm" className="gap-1.5 font-bold shadow-sm">
            <Plus className="h-4 w-4" /> Provision New Product
          </Button>
        </Link>
      </div>

      {/* Control Filter Bar Panel Wrapper Box */}
      <div className="bg-white border rounded-xl p-4 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-2.5">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search catalog matching names or sku designations..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="pl-9 text-xs"
              />
            </div>
            <Button type="submit" size="sm" variant="secondary" className="font-bold text-xs px-4">Search</Button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={filters.lowStockOnly ? "destructive" : "outline"}
              className="text-xs font-bold h-9 gap-1"
              onClick={() => dispatch(setFilters({ lowStockOnly: !filters.lowStockOnly }))}
            >
              <AlertCircle className="h-3.5 w-3.5" /> Risk Only Flag
            </Button>
            
            <Button
              size="sm"
              variant="ghost"
              className="text-xs font-bold h-9 gap-1 text-slate-500 hover:text-slate-900"
              onClick={() => {
                setLocalSearch("");
                dispatch(clearFilters());
              }}
            >
              <FilterX className="h-3.5 w-3.5" /> Wipe Rules
            </Button>
          </div>
        </div>

        {/* Category pills selection ribbon line */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-thin">
          <span className="text-muted-foreground font-bold shrink-0 mr-1">Group Segments:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => dispatch(setFilters({ category: cat }))}
              className={`px-3 py-1 rounded-full capitalize border transition-all font-semibold shrink-0 select-none ${
                filters.category === cat
                  ? "bg-slate-900 border-slate-900 text-white font-bold"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Active Grid Cells Output Display Frame panel */}
      {processedProductsList.length === 0 ? (
        <div className="bg-white border rounded-2xl p-16 text-center shadow-sm">
          <Package className="h-10 w-10 text-muted-foreground/60 mx-auto mb-3" />
          <h3 className="font-bold text-base text-slate-800">Empty Catalog Index Segment Match</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1">No registered records satisfy the current parameters.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {processedProductsList.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onEdit={(p) => alert(`Routing Profile Redirection Event for payload: ${p.id}. Edit route configuration attached client-side.`)}
              onDelete={handleRemoveItem}
              onRecordMovement={() => dispatch(fetchProducts())}
            />
          ))}
        </div>
      )}
    </div>
  );
}