// context/WarehouseContext.tsx
"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

interface WarehouseContextValue {
  warehouseName: string;
  setWarehouseName: (name: string) => void;
  currency: "USD" | "EUR" | "GBP" | "INR";
  setCurrency: (c: "USD" | "EUR" | "GBP" | "INR") => void;
  formatPrice: (cents: number) => string;
  lowStockThresholdOverride: number | null;
  setLowStockThresholdOverride: (n: number | null) => void;
}

const WarehouseContext = createContext<WarehouseContextValue | undefined>(undefined);

export function WarehouseProvider({ children }: { children: React.ReactNode }) {
  // We set safe, hardcoded default values for the initial rendering pass
  const [warehouseName, setWarehouseName] = useState<string>("Central Hub Logistics");
  const [currency, setCurrency] = useState<"USD" | "EUR" | "GBP" | "INR">("USD");
  const [lowStockThresholdOverride, setLowStockThresholdOverride] = useState<number | null>(null);

  // Hydrate configurations from localStorage safely ONLY after mounting on the client browser
  useEffect(() => {
    const savedName = localStorage.getItem("wh_name");
    const savedCurrency = localStorage.getItem("wh_currency");
    const savedOverride = localStorage.getItem("wh_override");

    if (savedName) setWarehouseName(savedName);
    if (savedCurrency) setCurrency(savedCurrency as any);
    if (savedOverride) setLowStockThresholdOverride(savedOverride === "null" ? null : Number(savedOverride));
  }, []);

  const handleSetName = (name: string) => {
    setWarehouseName(name);
    localStorage.setItem("wh_name", name);
  };

  const handleSetCurrency = (c: "USD" | "EUR" | "GBP" | "INR") => {
    setCurrency(c);
    localStorage.setItem("wh_currency", c);
  };

  const handleSetOverride = (n: number | null) => {
    setLowStockThresholdOverride(n);
    localStorage.setItem("wh_override", n !== null ? String(n) : "null");
  };

  const formatPrice = (cents: number) => {
    const localeMap = { USD: "en-US", EUR: "de-DE", GBP: "en-GB", INR: "en-IN" };
    return new Intl.NumberFormat(localeMap[currency], {
      style: "currency",
      currency: currency,
    }).format(cents / 100);
  };

  // CRITICAL FIX: The Context Provider wrapper MUST always be returned immediately 
  // so child sub-hooks don't throw an undefined exception during initialization.
  return (
    <WarehouseContext.Provider
      value={{
        warehouseName,
        setWarehouseName: handleSetName,
        currency,
        setCurrency: handleSetCurrency,
        formatPrice,
        lowStockThresholdOverride,
        setLowStockThresholdOverride: handleSetOverride,
      }}
    >
      {children}
    </WarehouseContext.Provider>
  );
}

export function useWarehouse() {
  const context = useContext(WarehouseContext);
  if (!context) {
    throw new Error("useWarehouse hook must be utilized inside a WarehouseProvider.");
  }
  return context;
}