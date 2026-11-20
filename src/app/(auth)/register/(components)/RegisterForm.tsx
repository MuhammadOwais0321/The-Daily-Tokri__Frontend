"use client";

import * as React from "react";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LoaderCircle, Lock, Phone, User } from "lucide-react";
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
import { usePreventAutofill } from "@/hooks/use-prevent-autofill";
import { ApiError } from "@/lib/networking/request";
import { publicRoutes } from "@/lib/routes/routes";
import { scrollToFirstError } from "@/lib/utils";
import { registerSchema, type RegisterFormData } from "@/modules/zod/register.model";
import { useRegister } from "@/services/auth/mutations";

export function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const emailAutofillGuard = usePreventAutofill();
  const passwordAutofillGuard = usePreventAutofill();
  const confirmAutofillGuard = usePreventAutofill();

  const registerMutation = useRegister();

  const {
    register,
    control,
    setValue,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  });

  const watchedEmail = useWatch({ control, name: "email" }) ?? "";

  const onSubmit = (data: RegisterFormData) => {
    const trimmedPhone = data.phone?.trim();
    registerMutation.mutate(
      {
        name: data.fullName,
        email: data.email,
        password: data.password,
        ...(trimmedPhone ? { phone: trimmedPhone } : {}),
      },
      {
        onSuccess: () => {
          router.push(
            `${publicRoutes.verifyEmail}?email=${encodeURIComponent(data.email)}`,
          );
        },
        onError: (error) => {
          if (error instanceof ApiError && error.status === 409) {
            const lower = error.message.toLowerCase();
            if (lower.includes("email")) {
              setError("email", { message: error.message });
            } else if (lower.includes("mobile") || lower.includes("phone")) {
              setError("phone", { message: error.message });
            }
          }
        },
      },
    );
  };

  const isPending = isSubmitting || registerMutation.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Account</CardTitle>
        <CardDescription>
          Register as a customer to shop, save addresses, and track orders.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          id="register-form"
          className="space-y-4"
          autoComplete="off"
          onSubmit={handleSubmit(onSubmit, () => scrollToFirstError("register-form"))}
          noValidate
        >
          <InputField
            id="register-full-name"
            type="text"
            label="Full Name"
            autoComplete="off"
            placeholder="Muhammad Owais"
            leftIcon={<User className="size-4" />}
            error={errors.fullName?.message}
            {...register("fullName")}
          />

          <EmailSuggestionField
            id="register-email"
            label="Email"
            autoComplete="off"
            placeholder="you@example.com"
            currentValue={watchedEmail}
            onSelectSuggestion={(email) =>
              setValue("email", email, { shouldValidate: true, shouldDirty: true })
            }
            error={errors.email?.message}
            {...emailAutofillGuard}
            {...register("email")}
          />

          <InputField
            id="register-phone"
            type="tel"
            label="Phone (Optional)"
            autoComplete="off"
            placeholder="+44 7700 900077"
            leftIcon={<Phone className="size-4" />}
            error={errors.phone?.message}
            {...register("phone")}
          />

          <InputField
            id="register-password"
            type={showPassword ? "text" : "password"}
            label="Password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            hint="Use 8 to 72 characters."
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
            {...passwordAutofillGuard}
            {...register("password")}
          />

          <InputField
            id="register-confirm-password"
            type={showConfirmPassword ? "text" : "password"}
            label="Confirm Password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            leftIcon={<Lock className="size-4" />}
            rightIcon={
              <button
                type="button"
                aria-label={
                  showConfirmPassword ? "Hide confirm password" : "Show confirm password"
                }
                className="text-muted-foreground hover:text-foreground cursor-pointer"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
              >
                {showConfirmPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            }
            error={errors.confirmPassword?.message}
            {...confirmAutofillGuard}
            {...register("confirmPassword")}
          />

          <div className="space-y-1.5">
            <div className="flex items-start gap-2">
              <input
                id="register-terms"
                type="checkbox"
                aria-invalid={Boolean(errors.terms)}
                className="mt-0.5 size-4 rounded border-input accent-primary cursor-pointer"
                {...register("terms")}
              />
              <Label htmlFor="register-terms" className="text-xs font-normal leading-snug cursor-pointer">
                I agree to the Terms of Service and Privacy Policy.
              </Label>
            </div>
            {errors.terms?.message ? (
              <p className="text-xs font-medium text-destructive">
                {errors.terms.message}
              </p>
            ) : null}
          </div>

          <Button type="submit" variant="cta" className="w-full" disabled={isPending}>
            {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
            Create Account
          </Button>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col gap-2 border-t border-border pt-4 text-center text-xs text-muted-foreground">
        <p>
          Already have an account?{" "}
          <Link
            href={publicRoutes.login}
            className="font-medium text-primary hover:underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
