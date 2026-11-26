"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  saveRecentEmail,
  saveRememberedEmail,
} from "@/lib/email-suggestions";
import { toastError, toastSuccess } from "@/lib/toast";
import { useAuthStore } from "@/stores/auth-store";
import { useShopStore } from "@/stores/shop-store";
import { authService } from "./index";
import { authKeys } from "./queries";
import type {
  IChangePasswordPayload,
  IEmailOnlyPayload,
  ILoginPayload,
  IRegisterPayload,
  IResetPasswordPayload,
  IVerifyEmailPayload,
} from "./types";

export function useLogin() {
  const setAuth = useAuthStore((state) => state.setAuth);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ILoginPayload) => authService.login(payload),
    onSuccess: (data, variables) => {
      const rememberMe = Boolean(variables.rememberMe);
      queryClient.clear();
      setAuth(data.accessToken, data.user, rememberMe);
      saveRecentEmail(data.user.email);
      saveRememberedEmail(rememberMe ? data.user.email : null);
      queryClient.setQueryData(authKeys.me, data.user);
      toastSuccess("Welcome back", `Signed in as ${data.user.name}`);
    },
    onError: (error: Error) => {
      toastError("Sign in failed", error.message);
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (payload: IRegisterPayload) => authService.register(payload),
    onSuccess: (data) => {
      toastSuccess(
        "Account created",
        data.message || "Please verify your email with the 6-digit code.",
      );
    },
    onError: (error: Error) => {
      toastError("Registration failed", error.message);
    },
  });
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: (payload: IVerifyEmailPayload) => authService.verifyEmail(payload),
    onSuccess: (data) => {
      toastSuccess("Email verified", data.message);
    },
    onError: (error: Error) => {
      toastError("Verification failed", error.message);
    },
  });
}

export function useResendVerification() {
  return useMutation({
    mutationFn: (payload: IEmailOnlyPayload) =>
      authService.resendVerification(payload),
    onSuccess: (data) => {
      toastSuccess("Code sent", data.message);
    },
    onError: (error: Error) => {
      toastError("Could not resend code", error.message);
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (payload: IEmailOnlyPayload) => authService.forgotPassword(payload),
    onSuccess: (data) => {
      toastSuccess("Code sent", data.message);
    },
    onError: (error: Error) => {
      toastError("Request failed", error.message);
    },
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: IResetPasswordPayload) =>
      authService.resetPassword(payload),
    onSuccess: (data) => {
      toastSuccess("Password reset", data.message);
    },
    onError: (error: Error) => {
      toastError("Password reset failed", error.message);
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: IChangePasswordPayload) =>
      authService.changePassword(payload),
    onSuccess: (data) => {
      toastSuccess(
        "Password updated",
        data.message || "Your password has been changed.",
      );
    },
    onError: (error: Error) => {
      toastError("Could not change password", error.message);
    },
  });
}

export function useLogout() {
  const logoutStore = useAuthStore((state) => state.logout);
  const resetCartLocal = useShopStore((state) => state.resetCartLocal);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      logoutStore();
      resetCartLocal();
      queryClient.clear();
    },
  });
}
