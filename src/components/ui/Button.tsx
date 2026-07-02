import { forwardRef, type ButtonHTMLAttributes } from "react";

import { cx } from "@/components/data-table/utils";

type Variant = "primary" | "secondary" | "ghost";

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-brand text-white hover:bg-brand-accent focus-visible:ring-brand-soft",
  secondary:
    "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:ring-brand-soft",
  ghost:
    "text-slate-600 hover:bg-slate-100 focus-visible:ring-brand-soft",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button({ variant = "secondary", className, type, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type={type ?? "button"}
        className={cx(
          "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium",
          "transition-colors focus:outline-none focus-visible:ring-2",
          "disabled:cursor-not-allowed disabled:opacity-40",
          VARIANT_CLASSES[variant],
          className,
        )}
        {...rest}
      />
    );
  },
);
