// app/layout.tsx
"use client";

import "./globals.css";
import React, { useEffect, useState } from "react";
import { Inter } from "next/font/google";
import { Providers } from "./providers";
import { fetchMovements } from "@/store/movementSlice";
import { useWarehouse } from "@/context/WarehouseContext";
import { useInventoryStats } from "@/hooks/useInventoryStats";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store";
import { fetchProducts } from "@/store/productSlice";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  History,
  AlertTriangle,
  Warehouse,
  Menu,
  X,
  Coins,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const inter = Inter({ subsets: ["latin"] });

function AppShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();
  const { warehouseName, currency, setCurrency } = useWarehouse();

  // Dynamic alerts counter derived automatically via local stats hook configuration
  const { lowStockCount } = useInventoryStats();
  const reduxStatus = useSelector((state: RootState) => state.products.status);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Trigger continuous baseline hydration fetch routine across the application shell layer
  useEffect(() => {
    if (reduxStatus === "idle") {
      dispatch(fetchProducts());
      dispatch(fetchMovements());
    }
  }, [reduxStatus, dispatch]);

  const navItems = [
    {
      label: "Dashboard",
      href: "/",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      label: "Products Catalog",
      href: "/products",
      icon: <Package className="h-4 w-4" />,
    },
    {
      label: "Add Product",
      href: "/add",
      icon: <PlusCircle className="h-4 w-4" />,
    },
    {
      label: "Stock Movements",
      href: "/movements",
      icon: <History className="h-4 w-4" />,
    },
    {
      label: "Alerts Control",
      href: "/alerts",
      icon: <AlertTriangle className="h-4 w-4" />,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
    },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 border-r border-slate-800">
      {/* Sidebar Header Section mapping warehouse properties */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="p-2 bg-blue-600 rounded-lg text-white">
          <Warehouse className="h-5 w-5" />
        </div>
        <div className="overflow-hidden">
          <h2 className="font-black text-sm uppercase tracking-wide truncate text-slate-200">
            Inventory Engine
          </h2>
          <p className="text-xs text-slate-400 truncate font-semibold">
            {warehouseName}
          </p>
        </div>
      </div>

      {/* Navigation Mapping Section */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold tracking-tight transition-all select-none ${
                isActive
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/10"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              }`}
            >
              <div className="flex items-center gap-3">
                {item.icon}
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span className="bg-destructive text-destructive-foreground px-2 py-0.5 rounded-full text-[10px] font-black tracking-normal animate-pulse">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer Controls Panel */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-400 px-2">
          <span className="flex items-center gap-1">
            <Coins className="h-3 w-3" /> System Currency:
          </span>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as any)}
            className="bg-slate-800 border-slate-700 rounded text-slate-200 py-0.5 px-1 cursor-pointer outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
            <option value="INR">INR (₹)</option>
          </select>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Persistent Sidebar Structural Placement Layout */}
      <aside className="hidden md:block w-64 fixed inset-y-0 left-0 z-20">
        <SidebarContent />
      </aside>

      {/* Mobile Shell Drawer Floating Layout Triggers */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        <header className="md:hidden flex items-center justify-between bg-slate-900 text-white px-4 py-4 sticky top-0 z-30 shadow-md">
          <div className="flex items-center gap-2">
            <Warehouse className="h-5 w-5 text-blue-500" />
            <span className="font-bold text-sm tracking-tight truncate max-w-[180px]">
              {warehouseName}
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="text-white hover:bg-slate-800"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </header>

        {/* Mobile Slide-over Drawer Backdrop Layer overlay overlay */}
        {mobileOpen && (
          <div className="md:hidden fixed inset-0 z-40 flex">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative w-full max-w-xs h-full animate-in slide-in-from-left duration-200">
              <SidebarContent />
            </div>
          </div>
        )}

        <main className="flex-1 p-4 md:p-8 overflow-y-auto max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <AppShellInner>{children}</AppShellInner>
        </Providers>
      </body>
    </html>
  );
}
