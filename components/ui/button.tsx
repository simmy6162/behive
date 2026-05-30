import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
          {
            // Default
            "bg-foreground text-background hover:opacity-90": variant === "default",
            // Destructive
            "bg-red-600 text-white hover:bg-red-700": variant === "destructive",
            // Outline
            "border border-border bg-background hover:bg-muted hover:text-foreground": variant === "outline",
            // Secondary
            "bg-muted text-foreground hover:opacity-80": variant === "secondary",
            // Ghost
            "hover:bg-muted hover:text-foreground": variant === "ghost",
            // Link
            "underline-offset-4 hover:underline text-foreground bg-transparent": variant === "link",
          },
          {
            "h-10 py-2 px-4": size === "default",
            "h-9 px-3 rounded-md": size === "sm",
            "h-11 px-8 rounded-md": size === "lg",
            "h-10 w-10": size === "icon",
          },
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
