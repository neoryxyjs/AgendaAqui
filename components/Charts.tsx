"use client";

import React, { memo } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";

interface PopularServicesChartProps {
  data: Array<{ name: string; count: number }>;
}

export const PopularServicesChart = memo(function PopularServicesChart({ data }: PopularServicesChartProps) {

  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart
        data={data}
        margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
        barCategoryGap="20%"
      >
        <defs>
          <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.9} />
            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.7} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.3} />
        <XAxis
          dataKey="name"
          angle={-45}
          textAnchor="end"
          height={100}
          tick={{ fill: "#6b7280", fontSize: 11, fontWeight: 500 }}
          interval={0}
        />
        <YAxis 
          tick={{ fill: "#6b7280", fontSize: 12, fontWeight: 500 }}
          tickLine={{ stroke: "#9ca3af" }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
            padding: "12px",
          }}
          labelStyle={{ 
            color: "#1f2937", 
            fontWeight: 600, 
            marginBottom: "8px",
            fontSize: "13px"
          }}
          itemStyle={{ 
            color: "#4b5563", 
            fontSize: "13px",
            padding: "4px 0"
          }}
          cursor={{ fill: "rgba(99, 102, 241, 0.1)" }}
        />
        <Bar
          dataKey="count"
          fill="url(#colorGradient)"
          radius={[12, 12, 0, 0]}
          animationDuration={1000}
          isAnimationActive={true}
        />
      </BarChart>
    </ResponsiveContainer>
  );
});

interface StatusChartProps {
  data: Array<{ name: string; value: number; color: string }>;
}

export const StatusChart = memo(function StatusChart({ data }: StatusChartProps) {
  const filteredData = data.filter(entry => entry.value > 0);
  
  const COLORS = {
    'Confirmadas': '#10b981',
    'Pendientes': '#f59e0b',
    'Completadas': '#3b82f6',
    'Canceladas': '#ef4444',
  };

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: {
    cx: number;
    cy: number;
    midAngle: number;
    innerRadius: number;
    outerRadius: number;
    percent: number;
  }) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percent < 0.05) return null;

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        fontSize={13}
        fontWeight={600}
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <ResponsiveContainer width="100%" height={320}>
      <PieChart>
        <defs>
          {Object.entries(COLORS).map(([name, color]) => (
            <linearGradient key={name} id={`gradient-${name}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={1} />
              <stop offset="100%" stopColor={color} stopOpacity={0.7} />
            </linearGradient>
          ))}
        </defs>
        <Pie
          data={filteredData}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={renderCustomLabel}
          outerRadius={110}
          innerRadius={50}
          paddingAngle={3}
          dataKey="value"
          animationDuration={1000}
          isAnimationActive={true}
        >
          {filteredData.map((entry, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={`url(#gradient-${entry.name})`}
              stroke="#fff"
              strokeWidth={2}
            />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
            padding: "12px",
          }}
          labelStyle={{ 
            color: "#1f2937", 
            fontWeight: 600, 
            marginBottom: "8px",
            fontSize: "13px"
          }}
          itemStyle={{ 
            color: "#4b5563", 
            fontSize: "13px",
            padding: "4px 0"
          }}
        />
        <Legend
          verticalAlign="bottom"
          height={60}
          iconType="circle"
          wrapperStyle={{
            paddingTop: "20px",
            fontSize: "12px",
            fontWeight: 500,
          }}
          formatter={(value) => (
            <span style={{ color: "#4b5563", fontWeight: 500 }}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
});

interface WeeklyChartProps {
  data: Array<{ name: string; value: number }>;
}

export const WeeklyChart = memo(function WeeklyChart({ data }: WeeklyChartProps) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <AreaChart
        data={data}
        margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
      >
        <defs>
          <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.3} />
        <XAxis
          dataKey="name"
          tick={{ fill: "#6b7280", fontSize: 12, fontWeight: 500 }}
          tickLine={{ stroke: "#9ca3af" }}
        />
        <YAxis 
          tick={{ fill: "#6b7280", fontSize: 12, fontWeight: 500 }}
          tickLine={{ stroke: "#9ca3af" }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
            padding: "12px",
          }}
          labelStyle={{ 
            color: "#1f2937", 
            fontWeight: 600, 
            marginBottom: "8px",
            fontSize: "13px"
          }}
          itemStyle={{ 
            color: "#4b5563", 
            fontSize: "13px",
            padding: "4px 0"
          }}
          cursor={{ stroke: "#8b5cf6", strokeWidth: 2 }}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke="#8b5cf6"
          strokeWidth={3}
          fill="url(#areaGradient)"
          animationDuration={1000}
          isAnimationActive={true}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke="#6366f1"
          strokeWidth={2}
          dot={{ fill: "#6366f1", r: 5, strokeWidth: 2, stroke: "#fff" }}
          activeDot={{ r: 7, strokeWidth: 2, stroke: "#fff" }}
          animationDuration={1000}
          isAnimationActive={true}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
});

// Nuevo componente para gráfico de ingresos
interface RevenueChartProps {
  data: Array<{ date: string; revenue: number }>;
}

export const RevenueChart = memo(function RevenueChart({ data }: RevenueChartProps) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart
        data={data}
        margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
      >
        <defs>
          <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.3} />
        <XAxis
          dataKey="date"
          tick={{ fill: "#6b7280", fontSize: 12, fontWeight: 500 }}
          tickLine={{ stroke: "#9ca3af" }}
        />
        <YAxis 
          tick={{ fill: "#6b7280", fontSize: 12, fontWeight: 500 }}
          tickLine={{ stroke: "#9ca3af" }}
          tickFormatter={(value) => `$${value.toLocaleString()}`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
            padding: "12px",
          }}
          labelStyle={{ 
            color: "#1f2937", 
            fontWeight: 600, 
            marginBottom: "8px",
            fontSize: "13px"
          }}
          itemStyle={{ 
            color: "#4b5563", 
            fontSize: "13px",
            padding: "4px 0"
          }}
          formatter={(value: number) => [`$${value.toLocaleString()}`, "Ingresos"]}
          cursor={{ stroke: "#10b981", strokeWidth: 2 }}
        />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="#10b981"
          strokeWidth={3}
          fill="url(#revenueGradient)"
          animationDuration={1000}
          isAnimationActive={true}
        />
      </LineChart>
    </ResponsiveContainer>
  );
});
