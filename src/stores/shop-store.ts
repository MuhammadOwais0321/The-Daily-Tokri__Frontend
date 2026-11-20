"use client";

import { create } from "zustand";

interface ShopState {
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  resetCartLocal: () => void;
}

/** Client-only UI state for storefront cart drawer/interactions. */
export const useShopStore = create<ShopState>((set) => ({
  isCartOpen: false,
  setCartOpen: (open) => set({ isCartOpen: open }),
  resetCartLocal: () => set({ isCartOpen: false }),
}));
