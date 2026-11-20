"use client";

import * as React from "react";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, KeyRound, LoaderCircle, Lock, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { InputField } from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { usePreventAutofill } from "@/hooks/use-prevent-autofill";
import { publicRoutes } from "@/lib/routes/routes";
import { scrollToFirstError } from "@/lib/utils";
import {
  resetPasswordSchema,
  type ResetPasswordFormData,
} from "@/modules/zod/auth-recovery.model";
import { useResetPassword } from "@/services/auth/mutations";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") ?? "";

  const [showPassword, setShowPassword] = useState(false);
  const emailAutofillGuard = usePreventAutofill();
  const passwordAutofillGuard = usePreventAutofill();
  const confirmAutofillGuard = usePreventAutofill();
  const resetMutation = useResetPassword();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onChange",
    defaultValues: {
      email: initialEmail,
      code: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = (data: ResetPasswordFormData) => {
    resetMutation.mutate(
      {
        email: data.email,
        code: data.code,
        newPassword: data.newPassword,
      },
      {
        onSuccess: () => {
          router.replace(publicRoutes.login);
        },
      },
    );
  };

  const isPending = isSubmitting || resetMutation.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Set New Password</CardTitle>
        <CardDescription>
          Enter the code sent to your email and choose a new password.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          id="reset-password-form"
          className="space-y-4"
          autoComplete="off"
          onSubmit={handleSubmit(onSubmit, () =>
            scrollToFirstError("reset-password-form"),
          )}
          noValidate
        >
          <InputField
            id="reset-email"
            type="email"
            label="Email"
            autoComplete="off"
            placeholder="you@example.com"
            leftIcon={<Mail className="size-4" />}
            error={errors.email?.message}
            {...emailAutofillGuard}
            {...register("email")}
          />

          <InputField
            id="reset-code"
            type="text"
            autoComplete="one-time-code"
            label="Verification Code"
            placeholder="123456"
            leftIcon={<KeyRound className="size-4" />}
            error={errors.code?.message}
            {...register("code")}
          />

          <InputField
            id="reset-new-password"
            type={showPassword ? "text" : "password"}
            label="New Password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            leftIcon={<Lock className="size-4" />}
            rightIcon={
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            }
            error={errors.newPassword?.message}
            {...passwordAutofillGuard}
            {...register("newPassword")}
          />

          <InputField
            id="reset-confirm-password"
            type={showPassword ? "text" : "password"}
            label="Confirm New Password"
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            leftIcon={<Lock className="size-4" />}
            error={errors.confirmPassword?.message}
            {...confirmAutofillGuard}
            {...register("confirmPassword")}
          />

          <Button type="submit" variant="cta" className="w-full" disabled={isPending}>
            {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
            Reset Password
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-t border-border pt-4 text-xs text-muted-foreground">
        <Link
          href={publicRoutes.login}
          className="font-medium text-primary hover:underline underline-offset-4"
        >
          Back to Sign In
        </Link>
      </CardFooter>
    </Card>
  );
}
