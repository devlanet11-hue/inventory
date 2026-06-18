// components/ProductCard.tsx
"use client";

import React, { useState } from "react";
import { Product } from "@/types/inventory";
import { useWarehouse } from "@/context/WarehouseContext";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreVertical, Edit, Trash2, ArrowUpDown, AlertTriangle } from "lucide-react";
import { StockMovementForm } from "./StockMovementForm";

interface ProductCardProps {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
  onRecordMovement: () => void;
  className?: string;
}

export function ProductCard({ product, onEdit, onDelete, onRecordMovement, className }: ProductCardProps) {
  const { formatPrice, lowStockThresholdOverride } = useWarehouse();
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);

  const effectiveMinStock = lowStockThresholdOverride !== null ? lowStockThresholdOverride : product.minStockLevel;
  const isLowStock = product.quantity <= effectiveMinStock;

  // Stock indicator arithmetic requested by exam rule: quantity / (minStockLevel * 3)
  const structuralMaxBaseline = Math.max(effectiveMinStock * 3, 1);
  const progressPercentage = Math.min((product.quantity / structuralMaxBaseline) * 100, 100);

  // Dynamic status colors based on thresholds
  let progressColor = "bg-green-500";
  if (product.quantity <= effectiveMinStock) {
    progressColor = "bg-destructive";
  } else if (product.quantity <= effectiveMinStock * 2) {
    progressColor = "bg-yellow-500";
  }

  return (
    <>
      <Card className={`relative flex flex-col justify-between overflow-hidden shadow-md transition-all hover:shadow-lg ${className}`}>
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
          <div className="space-y-1 max-w-[85%]">
            <div className="flex flex-wrap gap-1 items-center">
              <Badge variant="outline" className="capitalize select-none">{product.category}</Badge>
              {isLowStock && (
                <Badge variant="destructive" className="animate-pulse gap-1 text-[10px] px-1 py-0 font-bold">
                  <AlertTriangle className="h-3 w-3" /> {product.quantity === 0 ? "OUT OF STOCK" : "LOW STOCK"}
                </Badge>
              )}
            </div>
            <CardTitle className="text-lg font-bold leading-tight truncate mt-1">{product.name}</CardTitle>
            <p className="text-xs text-muted-foreground font-mono tracking-wider">{product.sku}</p>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0 shrink-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(product)} className="gap-2 cursor-pointer">
                <Edit className="h-4 w-4" /> Edit Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setIsMovementModalOpen(true)} className="gap-2 cursor-pointer">
                <ArrowUpDown className="h-4 w-4" /> Log Movement
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(product.id)} className="gap-2 text-destructive focus:text-destructive cursor-pointer">
                <Trash2 className="h-4 w-4" /> Delete Item
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardHeader>

        <CardContent className="space-y-4 pt-2 flex-grow">
          <p className="text-sm text-muted-foreground line-clamp-2 h-10">{product.description || "No description provided."}</p>
          
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold tracking-tight text-primary">
              {formatPrice(product.price)}
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              Unit Cost: {formatPrice(product.costPrice)}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-muted-foreground">Available Inventory level:</span>
              <span className={isLowStock ? "text-destructive font-bold" : "text-foreground"}>
                {product.quantity} / {product.unit}
              </span>
            </div>
            <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
              <div className={`h-full ${progressColor} transition-all duration-500`} style={{ width: `${progressPercentage}%` }} />
            </div>
          </div>
        </CardContent>

        <CardFooter className="bg-muted/50 px-6 py-3 text-xs text-muted-foreground flex justify-between border-t mt-auto">
          <span className="truncate">Supplier: <strong>{product.supplier || "N/A"}</strong></span>
        </CardFooter>
      </Card>

      <StockMovementForm 
        product={product} 
        isOpen={isMovementModalOpen} 
        onClose={() => {
          setIsMovementModalOpen(false);
          onRecordMovement();
        }} 
      />
    </>
  );
}