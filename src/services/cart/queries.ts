"use client";

import { useQuery } from "@tanstack/react-query";
import { cartService } from "./index";

export const cartKeys = {
  cart: ["cart"] as const,
};

export function useGetCart(enabled = true) {
  return useQuery({
    queryKey: cartKeys.cart,
    queryFn: ({ signal }) => cartService.get(signal),
    enabled,
  });
}
