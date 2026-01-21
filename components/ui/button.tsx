"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
 //agar utils rename kiya ho to utils likhna

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost"
  size?: "default" | "icon"
}

export function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",

        // variants
        variant === "default" &&
          "bg-primary text-primary-foreground hover:bg-primary/90",
        variant === "outline" &&
          "border border-border bg-background hover:bg-accent",
        variant === "ghost" &&
          "bg-transparent hover:bg-accent",

        // sizes
        size === "default" && "h-10 px-4 py-2",
        size === "icon" && "h-10 w-10",

        className
      )}
      {...props}
    />
  )
}