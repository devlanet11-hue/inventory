// hooks/useStockMovement.ts
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store";
import { StockMovementType } from "@/types/inventory";
import { recordMovement } from "@/store/movementSlice";

export function useStockMovement(productId: string, currentStock: number) {
  const dispatch = useDispatch<AppDispatch>();
  const [movementType, setMovementType] = useState<StockMovementType>("restock");
  const [quantity, setQuantity] = useState<number>(0);
  const [note, setNote] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Compute validation guardrail conditions
  const projectedStockChange = (movementType === "sale" || movementType === "adjustment") ? -quantity : quantity;
  const targetStockProjectionResult = currentStock + projectedStockChange;

  // Transaction safety submission safeguard logic 
  const canSubmit = quantity > 0 && targetStockProjectionResult >= 0;

  const submit = async (onSuccess?: () => void) => {
    if (!canSubmit) {
      setError("Invalid transaction metrics profile submitted.");
      return;
    }
    
    setIsSubmitting(true);
    setError(null);

    try {
      const result = await dispatch(recordMovement({
        productId,
        type: movementType,
        quantity,
        note: note.trim() || undefined
      })).unwrap();
      
      // Clear local working hook parameters upon successful validation
      setQuantity(0);
      setNote("");
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err || "Failed to commit stock movement ledger transaction entry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    movementType,
    setMovementType,
    quantity,
    setQuantity,
    note,
    setNote,
    canSubmit,
    submit,
    isSubmitting,
    error,
    projectedStockLevel: targetStockProjectionResult
  };
}