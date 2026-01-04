"use client";

import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export function ChartSkeleton() {
  return (
    <div className="w-full h-[300px]">
      <Skeleton height={300} borderRadius={12} />
    </div>
  );
}

export function StatsCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
      <Skeleton height={40} width="60%" className="mb-2" />
      <Skeleton height={24} width="40%" />
    </div>
  );
}

