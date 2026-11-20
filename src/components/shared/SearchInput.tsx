"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";

export interface SearchInputProps {
  value?: string;
  onSearchChange: (value: string) => void;
  placeholder?: string;
  delay?: number;
  className?: string;
}

/** Debounced search input to avoid firing API requests on every keystroke. */
export function SearchInput({
  value = "",
  onSearchChange,
  placeholder = "Search...",
  delay = 350,
  className,
}: SearchInputProps) {
  const [localValue, setLocalValue] = useState(value);
  const [prevValue, setPrevValue] = useState(value);
  const debounced = useDebounce(localValue, delay);

  if (value !== prevValue) {
    setPrevValue(value);
    setLocalValue(value);
  }

  useEffect(() => {
    if (debounced !== value) {
      onSearchChange(debounced);
    }
  }, [debounced, onSearchChange, value]);

  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="pl-9"
      />
    </div>
  );
}
