"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StarRatingProps {
  value: number;
  onChange?: (rating: number) => void;
  disabled?: boolean;
  size?: "sm" | "md";
}

export function StarRating({
  value,
  onChange,
  disabled = false,
  size = "sm",
}: StarRatingProps) {
  const iconClass = size === "md" ? "size-5" : "size-3.5";

  return (
    <div
      className="inline-flex items-center gap-0.5"
      role={onChange ? "radiogroup" : undefined}
      aria-label={onChange ? "Select star rating" : `${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        if (!onChange) {
          return (
            <Star
              key={star}
              className={cn(
                iconClass,
                filled
                  ? "fill-primary text-primary"
                  : "text-muted-foreground/40",
              )}
            />
          );
        }

        return (
          <button
            key={star}
            type="button"
            disabled={disabled}
            aria-label={`${star} star${star === 1 ? "" : "s"}`}
            aria-checked={value === star}
            role="radio"
            onClick={() => onChange(star)}
            className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <Star
              className={cn(
                iconClass,
                star <= value
                  ? "fill-primary text-primary"
                  : "text-muted-foreground/40 hover:text-primary/60",
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
