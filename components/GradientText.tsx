"use client";

import { ReactNode } from "react";
import { clsx } from "clsx";

interface GradientTextProps {
  children: ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "accent";
}

export function GradientText({ children, className, variant = "primary" }: GradientTextProps) {
  const variants = {
    primary: "bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600",
    secondary: "bg-gradient-to-r from-blue-600 to-cyan-600",
    accent: "bg-gradient-to-r from-orange-500 to-red-500",
  };

  return (
    <span className={clsx("bg-clip-text text-transparent", variants[variant], className)}>
      {children}
    </span>
  );
}

