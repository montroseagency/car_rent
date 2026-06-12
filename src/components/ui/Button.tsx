"use client";

import { cn } from "@/lib/utils";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { forwardRef } from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "danger";
  size?: "sm" | "md" | "lg" | "xl";
  asChild?: boolean;
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      asChild = false,
      loading = false,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 cursor-pointer select-none whitespace-nowrap",
          "disabled:opacity-40 disabled:cursor-not-allowed",
          // Variants
          variant === "primary" &&
            "bg-[#d4a234] text-[#0e0c0a] hover:bg-[#b88a28] active:scale-[0.98] shadow-sm",
          variant === "secondary" &&
            "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200 active:scale-[0.98]",
          variant === "ghost" &&
            "bg-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-100",
          variant === "outline" &&
            "border border-gray-200 bg-white text-gray-700 hover:border-amber-400 hover:text-amber-600 hover:bg-amber-50 active:scale-[0.98]",
          variant === "danger" &&
            "bg-red-600 text-white hover:bg-red-700 active:scale-[0.98]",
          // Sizes
          size === "sm"  && "h-8  px-3 text-xs  rounded-md",
          size === "md"  && "h-10 px-4 text-sm  rounded-lg",
          size === "lg"  && "h-12 px-6 text-sm  rounded-xl",
          size === "xl"  && "h-14 px-8 text-base rounded-xl",
          className
        )}
        {...props}
      >
        {loading && !asChild && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        )}
        <Slottable>{children}</Slottable>
      </Comp>
    );
  }
);

Button.displayName = "Button";
export { Button };
