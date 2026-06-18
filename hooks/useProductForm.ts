// hooks/useProductForm.ts
import { useState, useEffect } from "react";
import { Product } from "@/types/inventory";

interface FormHookProps {
  initialValues?: Partial<Product>;
  onSubmit: (values: any) => Promise<void> | void;
}

export function useProductForm({ initialValues, onSubmit }: FormHookProps) {
  const [values, setValues] = useState<any>({
    name: "",
    sku: "",
    category: "electronics",
    description: "",
    price: 0,
    costPrice: 0,
    quantity: 0,
    minStockLevel: 0,
    unit: "pcs",
    supplier: "",
    imageUrl: "",
    ...initialValues,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDirty, setIsDirty] = useState(false);

  // Re-initialize when initial values shift (useful for asymmetric loading detail panels)
  useEffect(() => {
    if (initialValues) {
      setValues((prev: any) => ({ ...prev, ...initialValues }));
    }
  }, [initialValues]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { name: string; value: any }) => {
    const name = 'target' in e ? e.target.name : e.name;
    let value = 'target' in e ? e.target.value : e.value;

    // Auto-parse numeric values to keep data typed correctly
    if (["price", "costPrice", "quantity", "minStockLevel"].includes(name)) {
      value = value === "" ? 0 : Number(value);
    }

    const updatedValues = { ...values, [name]: value };
    setValues(updatedValues);
    
    // Check if form is dirty by comparing stringified baseline properties
    const initialBaseline = { ...values, ...initialValues };
    setIsDirty(JSON.stringify(updatedValues) !== JSON.stringify(initialBaseline));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!values.name || values.name.trim().length < 2) {
      newErrors.name = "Name is required and must contain at least 2 characters.";
    }

    // Strict SKU regex pattern mapping required by exam rule: e.g. ELEC-101
    const skuRegex = /^[A-Z]+-\d+$/;
    if (!values.sku || !skuRegex.test(values.sku.toUpperCase())) {
      newErrors.sku = "SKU is required and must follow the strict standard configuration profile format (e.g. ELEC-001).";
    }

    if (values.price <= 0) newErrors.price = "Price must be a positive non-zero value.";
    if (values.costPrice <= 0) newErrors.costPrice = "Cost Price must be a positive non-zero value.";
    if (values.quantity < 0) newErrors.quantity = "Quantity cannot be less than zero.";
    if (values.minStockLevel < 0) newErrors.minStockLevel = "Minimum Stock safety threshold cannot be negative.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      await onSubmit(values);
    }
  };

  const reset = () => {
    setValues(initialValues || {});
    setErrors({});
    setIsDirty(false);
  };

  return { values, handleChange, errors, handleSubmit, reset, isDirty, setValues };
}