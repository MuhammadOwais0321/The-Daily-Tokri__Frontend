"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";

export interface SearchInputProps {
  id?: string;
  value?: string;
  onSearchChange: (value: string) => void;
  placeholder?: string;
  delay?: number;
  className?: string;
}

/** Debounced search input to avoid firing API requests on every keystroke. */
export function SearchInput({
  id,
  value = "",
  onSearchChange,
  placeholder = "Search...",
  delay = 350,
  className,
}: SearchInputProps) {
  const [localValue, setLocalValue] = useState(value);
  const debounced = useDebounce(localValue, delay);

  const onSearchChangeRef = useRef(onSearchChange);
  useEffect(() => {
    onSearchChangeRef.current = onSearchChange;
  }, [onSearchChange]);

  const prevExternalValueRef = useRef(value);
  const skipNextDebounceRef = useRef(false);

  // Sync external `value` changes (e.g. Clear Filters or quick pills) without bouncing back to parent
  useEffect(() => {
    if (value !== prevExternalValueRef.current) {
      prevExternalValueRef.current = value;
      skipNextDebounceRef.current = debounced !== value;
      setLocalValue(value);
    }
  }, [value, debounced]);

  useEffect(() => {
    if (skipNextDebounceRef.current) {
      if (debounced === prevExternalValueRef.current) {
        skipNextDebounceRef.current = false;
      }
      return;
    }

    if (debounced !== prevExternalValueRef.current) {
      prevExternalValueRef.current = debounced;
      onSearchChangeRef.current(debounced);
    }
  }, [debounced]);

  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        id={id}
        type="search"
        value={localValue}
        onChange={(e) => {
          skipNextDebounceRef.current = false;
          setLocalValue(e.target.value);
        }}
        placeholder={placeholder}
        aria-label={placeholder}
        className="pl-9"
      />
    </div>
  );
}
