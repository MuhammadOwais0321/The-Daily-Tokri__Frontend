"use client";

import { useState, type FocusEvent } from "react";

/**
 * Prevents browsers from pre-filling saved credentials on initial page load
 * while immediately unlocking the input synchronously on focus.
 */
export function usePreventAutofill() {
  const [unlocked, setUnlocked] = useState(false);

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    event.currentTarget.readOnly = false;
    if (!unlocked) {
      setUnlocked(true);
    }
  };

  return {
    readOnly: !unlocked,
    onFocus: handleFocus,
  };
}
