import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merges conditional Tailwind CSS classes safely. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Smoothly scrolls and focuses the first invalid field inside a form. */
export function scrollToFirstError(formId: string): void {
  const form = document.getElementById(formId);
  if (!form) return;
  const firstInvalid = form.querySelector<HTMLElement>("[aria-invalid='true']");
  if (firstInvalid) {
    firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
    firstInvalid.focus({ preventScroll: true });
  }
}
