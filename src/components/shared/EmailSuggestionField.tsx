"use client";

import * as React from "react";
import { useMemo, useState } from "react";
import { Mail } from "lucide-react";
import { InputField, type InputFieldProps } from "@/components/shared/InputField";
import {
  buildEmailSuggestions,
  getEmailTypoSuggestion,
  getRecentEmails,
} from "@/lib/email-suggestions";

export interface EmailSuggestionFieldProps
  extends Omit<InputFieldProps, "type" | "leftIcon"> {
  currentValue: string;
  onSelectSuggestion: (email: string) => void;
}

/**
 * Email input wrapping `InputField` with pure-frontend recent/domain suggestions
 * and common domain typo detection (e.g. `@gmail.co`).
 */
export const EmailSuggestionField = React.forwardRef<
  HTMLInputElement,
  EmailSuggestionFieldProps
>(
  (
    {
      currentValue,
      onSelectSuggestion,
      onFocus,
      onBlur,
      ...rest
    },
    ref,
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [recentEmails, setRecentEmails] = useState<string[]>([]);

    const suggestions = useMemo(
      () => buildEmailSuggestions(currentValue, recentEmails),
      [currentValue, recentEmails],
    );

    const typoSuggestion = useMemo(
      () => getEmailTypoSuggestion(currentValue),
      [currentValue],
    );

    const showDropdown = isFocused && suggestions.length > 0;

    return (
      <div className="relative space-y-1.5">
        <InputField
          ref={ref}
          type="email"
          leftIcon={<Mail className="size-4" />}
          onFocus={(event) => {
            setRecentEmails(getRecentEmails());
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          {...rest}
        />

        {showDropdown ? (
          <ul
            role="listbox"
            aria-label="Email suggestions"
            className="absolute z-20 mt-1 w-full overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-md"
          >
            {suggestions.map((suggestion) => (
              <li key={suggestion} role="option" aria-selected={false}>
                <button
                  type="button"
                  onMouseDown={(event) => {
                    event.preventDefault();
                    onSelectSuggestion(suggestion);
                    setIsFocused(false);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs hover:bg-accent hover:text-accent-foreground cursor-pointer"
                >
                  <Mail className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">{suggestion}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {typoSuggestion ? (
          <p className="text-xs text-status-warning-foreground">
            Did you mean{" "}
            <button
              type="button"
              onClick={() => onSelectSuggestion(typoSuggestion)}
              className="font-semibold text-primary underline underline-offset-4 cursor-pointer"
            >
              {typoSuggestion}
            </button>
            ?
          </p>
        ) : null}
      </div>
    );
  },
);
EmailSuggestionField.displayName = "EmailSuggestionField";
