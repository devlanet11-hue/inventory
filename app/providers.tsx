// app/providers.tsx
"use client";

import React from "react";
import { Provider } from "react-redux";
import { store } from "@/store";
import { WarehouseProvider } from "@/context/WarehouseContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <WarehouseProvider>{children}</WarehouseProvider>
    </Provider>
  );
}