import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface InputFieldProps extends React.ComponentProps<"input"> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

/** Accessible labeled input field with error and hint support. */
export const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
  ({ id, label, error, hint, leftIcon, rightIcon, className, ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        <Label htmlFor={id}>{label}</Label>
        <div className="relative">
          {leftIcon ? (
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">
              {leftIcon}
            </span>
          ) : null}
          <Input
            id={id}
            ref={ref}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
            className={cn(leftIcon && "pl-9", rightIcon && "pr-9", className)}
            {...props}
          />
          {rightIcon ? (
            <span className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground">
              {rightIcon}
            </span>
          ) : null}
        </div>
        {error ? (
          <p id={`${id}-error`} className="text-xs font-medium text-destructive">
            {error}
          </p>
        ) : hint ? (
          <p id={`${id}-hint`} className="text-xs text-muted-foreground">
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);
InputField.displayName = "InputField";
