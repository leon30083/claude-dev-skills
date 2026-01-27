import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success" | "destructive" | "error" | "outline";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
        "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        {
          "bg-primary text-primary-foreground hover:bg-primary/80":
            variant === "default",
          "bg-green-500 text-white hover:bg-green-600": variant === "success",
          "bg-destructive text-destructive-foreground hover:bg-destructive/80":
            variant === "destructive" || variant === "error",
          "border border-input bg-background hover:bg-accent":
            variant === "outline",
        },
        className
      )}
      {...props}
    />
  );
}

export { Badge };
