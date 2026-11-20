"use client";

import * as React from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LoaderCircle, Lock } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { EmailSuggestionField } from "@/components/shared/EmailSuggestionField";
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
import { Label } from "@/components/ui/label";
import { getRememberedEmail } from "@/lib/email-suggestions";
import { ApiError } from "@/lib/networking/request";
import { adminRoutes, publicRoutes } from "@/lib/routes/routes";
import { scrollToFirstError } from "@/lib/utils";
import { loginSchema, type LoginFormData } from "@/modules/zod/login.model";
import { useLogin } from "@/services/auth/mutations";
import { useAuthStore } from "@/stores/auth-store";

export function LoginForm() {
  const router = useRouter();
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const token = useAuthStore((state) => state.token);
  const storeUser = useAuthStore((state) => state.user);

  const [showPassword, setShowPassword] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  const loginMutation = useLogin();

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema) as never,
    mode: "onChange",
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const watchedEmail = useWatch({ control, name: "email" }) ?? "";

  useEffect(() => {
    const remembered = getRememberedEmail();
    if (remembered) {
      setValue("email", remembered, { shouldValidate: true });
      setValue("rememberMe", true);
    }
  }, [setValue]);

  useEffect(() => {
    if (!hasHydrated || !token || !storeUser) return;
    router.replace(
      storeUser.role === "ADMIN" ? adminRoutes.dashboard : publicRoutes.shop,
    );
  }, [hasHydrated, token, storeUser, router]);

  const onSubmit = (data: LoginFormData) => {
    setUnverifiedEmail(null);
    loginMutation.mutate(
      {
        email: data.email,
        password: data.password,
        rememberMe: data.rememberMe,
      },
      {
        onSuccess: (response) => {
          router.replace(
            response.user.role === "ADMIN"
              ? adminRoutes.dashboard
              : publicRoutes.shop,
          );
        },
        onError: (error) => {
          if (
            error instanceof ApiError &&
            error.status === 403 &&
            error.message.toLowerCase().includes("verify your email")
          ) {
            setUnverifiedEmail(data.email);
          }
        },
      },
    );
  };

  const isPending = isSubmitting || loginMutation.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign In</CardTitle>
        <CardDescription>
          Enter your email and password to access your account.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          id="login-form"
          className="space-y-4"
          autoComplete="on"
          onSubmit={handleSubmit(onSubmit, () => scrollToFirstError("login-form"))}
          noValidate
        >
          {unverifiedEmail ? (
            <div className="rounded-md border border-border bg-status-warning p-3 text-xs text-status-warning-foreground">
              <p className="font-medium">Email verification required</p>
              <p className="mt-1">
                Verify your inbox before signing in.{" "}
                <Link
                  href={`${publicRoutes.verifyEmail}?email=${encodeURIComponent(unverifiedEmail)}`}
                  className="font-semibold underline underline-offset-4"
                >
                  Enter verification code
                </Link>
              </p>
            </div>
          ) : null}

          <EmailSuggestionField
            id="login-email"
            label="Email"
            autoComplete="email"
            placeholder="you@example.com"
            currentValue={watchedEmail}
            onSelectSuggestion={(email) =>
              setValue("email", email, { shouldValidate: true, shouldDirty: true })
            }
            error={errors.email?.message}
            {...register("email")}
          />

          <InputField
            id="login-password"
            type={showPassword ? "text" : "password"}
            label="Password"
            autoComplete="current-password"
            placeholder="Enter your password"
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
            error={errors.password?.message}
            {...register("password")}
          />

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <input
                id="login-remember"
                type="checkbox"
                className="size-4 rounded border-input accent-primary cursor-pointer"
                {...register("rememberMe")}
              />
              <Label htmlFor="login-remember" className="text-xs font-normal cursor-pointer">
                Remember me
              </Label>
            </div>
            <Link
              href={publicRoutes.forgotPassword}
              className="text-xs font-medium text-primary hover:underline underline-offset-4"
            >
              Forgot password?
            </Link>
          </div>

          <Button type="submit" variant="cta" className="w-full" disabled={isPending}>
            {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
            Sign In
          </Button>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col gap-2 border-t border-border pt-4 text-center text-xs text-muted-foreground">
        <p>
          New to The-Daily-Tokri?{" "}
          <Link
            href={publicRoutes.register}
            className="font-medium text-primary hover:underline underline-offset-4"
          >
            Create a customer account
          </Link>
        </p>
        <Link
          href={publicRoutes.home}
          className="text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
        >
          Back to storefront
        </Link>
      </CardFooter>
    </Card>
  );
}
