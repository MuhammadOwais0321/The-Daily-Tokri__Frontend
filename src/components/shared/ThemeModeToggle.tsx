"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useActiveTheme } from "@/hooks/use-active-theme";

/** Per-user Dark / Normal mode toggle button respecting admin's storewide default. */
export function ThemeModeToggle() {
  const { isDarkActive, toggleDarkLight } = useActiveTheme();

  return (
    <Button
      type="button"
      size="icon"
      variant="outline"
      aria-label={isDarkActive ? "Switch to normal light mode" : "Switch to dark mode"}
      title={isDarkActive ? "Switch to normal light mode" : "Switch to dark mode"}
      onClick={toggleDarkLight}
    >
      {isDarkActive ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );
}
