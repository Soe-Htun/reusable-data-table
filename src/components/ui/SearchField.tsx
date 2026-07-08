import { Search } from "lucide-react";

import { cx } from "@/components/data-table/utils";

export interface SearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchField({
  label,
  value,
  onChange,
  placeholder = "Search...",
  className,
}: SearchFieldProps) {
  return (
    <label className={cx("relative block", className)}>
      <span className="sr-only">{label}</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cx(
          "h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900",
          "shadow-sm outline-none transition-colors placeholder:text-slate-400",
          "focus:border-brand focus:ring-2 focus:ring-brand-soft/40",
        )}
      />
    </label>
  );
}
