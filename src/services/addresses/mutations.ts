"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { addressService } from "./index";
import { addressKeys } from "./queries";
import type { ICreateAddressPayload, IUpdateAddressPayload } from "./types";

export function useCreateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ICreateAddressPayload) => addressService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: addressKeys.all });
      toastSuccess("Address saved", "Delivery address added to your address book.");
    },
    onError: (error: Error) => {
      toastError("Failed to save address", error.message);
    },
  });
}

export function useUpdateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: IUpdateAddressPayload;
    }) => addressService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: addressKeys.all });
      toastSuccess("Address updated", "Your delivery address has been updated.");
    },
    onError: (error: Error) => {
      toastError("Failed to update address", error.message);
    },
  });
}

export function useSetDefaultAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => addressService.setDefault(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: addressKeys.all });
      toastSuccess("Default updated", "Default delivery address updated.");
    },
    onError: (error: Error) => {
      toastError("Failed to set default address", error.message);
    },
  });
}

export function useDeleteAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => addressService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: addressKeys.all });
      toastSuccess("Address deleted", "Address removed from your address book.");
    },
    onError: (error: Error) => {
      toastError("Failed to delete address", error.message);
    },
  });
}
