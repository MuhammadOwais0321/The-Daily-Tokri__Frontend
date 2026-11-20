"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { cartService } from "./index";
import { cartKeys } from "./queries";
import type { IAddToCartPayload, IUpdateCartItemPayload } from "./types";

export function useAddToCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: IAddToCartPayload) => cartService.addItem(payload),
    onSuccess: (cart) => {
      queryClient.setQueryData(cartKeys.cart, cart);
      toastSuccess("Added to cart", "Item added to your shopping basket.");
    },
    onError: (error: Error) => {
      toastError("Could not add to cart", error.message);
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      itemId,
      payload,
    }: {
      itemId: string;
      payload: IUpdateCartItemPayload;
    }) => cartService.updateItem(itemId, payload),
    onSuccess: (cart) => {
      queryClient.setQueryData(cartKeys.cart, cart);
    },
    onError: (error: Error) => {
      toastError("Could not update quantity", error.message);
    },
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => cartService.removeItem(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cartKeys.cart });
      toastSuccess("Removed", "Item removed from your cart.");
    },
    onError: (error: Error) => {
      toastError("Could not remove item", error.message);
    },
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => cartService.clear(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cartKeys.cart });
      toastSuccess("Cart cleared", "All items removed from your cart.");
    },
    onError: (error: Error) => {
      toastError("Could not clear cart", error.message);
    },
  });
}
