import { useCallback, useRef, useState } from "react";

// Controlled/uncontrolled bridge (Radix pattern): owns state when uncontrolled, else forwards.
export function useControllableState<T>(params: {
  controlled: T | undefined;
  defaultValue: T;
  onChange?: (value: T) => void;
}): [T, (next: T | ((prev: T) => T)) => void] {
  const { controlled, defaultValue, onChange } = params;
  const isControlled = controlled !== undefined;

  const [uncontrolled, setUncontrolled] = useState<T>(defaultValue);

  // latest value in a ref so functional updates work in controlled mode
  const valueRef = useRef<T>(isControlled ? (controlled as T) : uncontrolled);
  valueRef.current = isControlled ? (controlled as T) : uncontrolled;

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function"
          ? (next as (prev: T) => T)(valueRef.current)
          : next;

      if (!isControlled) setUncontrolled(resolved);
      onChange?.(resolved);
    },
    [isControlled, onChange],
  );

  return [valueRef.current, setValue];
}
