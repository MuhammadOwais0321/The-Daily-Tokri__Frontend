"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { EmailSuggestionField } from "@/components/shared/EmailSuggestionField";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { publicRoutes } from "@/lib/routes/routes";
import { scrollToFirstError } from "@/lib/utils";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormData,
} from "@/modules/zod/auth-recovery.model";
import { useForgotPassword } from "@/services/auth/mutations";

export function ForgotPasswordForm() {
  const router = useRouter();
  const forgotMutation = useForgotPassword();

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onChange",
    defaultValues: { email: "" },
  });

  const watchedEmail = useWatch({ control, name: "email" }) ?? "";

  const onSubmit = (data: ForgotPasswordFormData) => {
    forgotMutation.mutate(data, {
      onSuccess: () => {
        router.push(
          `${publicRoutes.resetPassword}?email=${encodeURIComponent(data.email)}`,
        );
      },
    });
  };

  const isPending = isSubmitting || forgotMutation.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Forgot Password</CardTitle>
        <CardDescription>
          Enter your account email and we will send you a password reset code.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          id="forgot-password-form"
          className="space-y-4"
          autoComplete="off"
          onSubmit={handleSubmit(onSubmit, () =>
            scrollToFirstError("forgot-password-form"),
          )}
          noValidate
        >
          <EmailSuggestionField
            id="forgot-email"
            label="Email"
            autoComplete="off"
            placeholder="you@example.com"
            currentValue={watchedEmail}
            onSelectSuggestion={(email) =>
              setValue("email", email, { shouldValidate: true, shouldDirty: true })
            }
            error={errors.email?.message}
            {...register("email")}
          />

          <Button type="submit" variant="cta" className="w-full" disabled={isPending}>
            {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
            Send Reset Code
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
