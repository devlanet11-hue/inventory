// components/CategoryDistributionChart.tsx
"use client";

import React from "react";
import { ProductCategory } from "@/types/inventory";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

interface CategoryDistributionChartProps {
  byCategory: Record<ProductCategory, number>;
  className?: string;
}

export function CategoryDistributionChart({ byCategory, className }: CategoryDistributionChartProps) {
  // Translate dictionary schema to Recharts array profile
  const data = Object.entries(byCategory)
    .map(([key, value]) => ({ name: key.toUpperCase(), value }))
    .filter((item) => item.value > 0);

  // High-contrast clean corporate palette assignments
  const COLORS = {
    ELECTRONICS: "#2563eb", // Blue
    CLOTHING: "#ec4899",    // Pink
    FOOD: "#10b981",        // Emerald
    FURNITURE: "#f59e0b",   // Amber
    TOOLS: "#ef4444",       // Red
    STATIONERY: "#8b5cf6",  // Purple
    OTHER: "#64748b"        // Slate
  };

  if (data.length === 0) {
    return (
      <div className={`flex items-center justify-center text-xs text-muted-foreground italic h-[240px] ${className}`}>
        No category allocation data matrix found.
      </div>
    );
  }

  return (
    <div className={`w-full h-[260px] flex flex-col justify-between ${className}`}>
      <ResponsiveContainer width="100%" height="85%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={4}
            dataKey="value"
          >
            {data.map((entry) => (
              <Cell 
                key={`cell-${entry.name}`} 
                fill={COLORS[entry.name as keyof typeof COLORS] || COLORS.OTHER} 
              />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ background: "#fff", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px" }}
          />
        </PieChart>
      </ResponsiveContainer>
      
      {/* Legend below the chart layout section */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center text-[11px] px-2 font-medium text-muted-foreground border-t pt-2">
        {data.map((entry) => {
          const color = COLORS[entry.name as keyof typeof COLORS] || COLORS.OTHER;
          return (
            <div key={entry.name} className="flex items-center gap-1.5 capitalize">
              <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: color }} />
              <span>{entry.name.toLowerCase()}: <strong>{entry.value}</strong></span>
            </div>
          );
        })}
      </div>
    </div>
  );
}