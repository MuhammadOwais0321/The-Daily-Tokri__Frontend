import type { UserRole } from "@/services/auth/types";

export interface IUserProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  isActive: boolean;
  isEmailVerified: boolean;
  totalOrders: number;
  totalSpent: string;
  lastLoginAt: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IUserStats {
  totalOrders: number;
  totalSpent: string;
  avgRating: number;
}

export interface IUserPreference {
  id: string;
  userId: string;
  pushNotification: boolean;
  emailNotification: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IUpdateUserProfilePayload {
  name?: string;
  phone?: string;
}

export interface IUpdateUserPreferencesPayload {
  pushNotification?: boolean;
  emailNotification?: boolean;
}
