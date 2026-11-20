import { toast } from "sonner";

/** Displays a success toast notification. */
export function toastSuccess(title: string, description?: string) {
  toast.success(title, description ? { description } : undefined);
}

/** Displays an error toast notification. */
export function toastError(title: string, description?: string) {
  toast.error(title, description ? { description } : undefined);
}
