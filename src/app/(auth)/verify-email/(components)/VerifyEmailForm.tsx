"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, LoaderCircle, Mail, RefreshCw } from "lucide-react";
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
import { publicRoutes } from "@/lib/routes/routes";
import { scrollToFirstError } from "@/lib/utils";
import {
  verifyEmailSchema,
  type VerifyEmailFormData,
} from "@/modules/zod/auth-recovery.model";
import { useResendVerification, useVerifyEmail } from "@/services/auth/mutations";

export function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") ?? "";

  const verifyMutation = useVerifyEmail();
  const resendMutation = useResendVerification();

  const {
    register,
    handleSubmit,
    getValues,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<VerifyEmailFormData>({
    resolver: zodResolver(verifyEmailSchema),
    mode: "onChange",
    defaultValues: {
      email: initialEmail,
      code: "",
    },
  });

  const onSubmit = (data: VerifyEmailFormData) => {
    verifyMutation.mutate(data, {
      onSuccess: () => {
        router.replace(publicRoutes.login);
      },
    });
  };

  const handleResend = async () => {
    const valid = await trigger("email");
    if (!valid) return;
    resendMutation.mutate({ email: getValues("email") });
  };

  const isPending = isSubmitting || verifyMutation.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Verify Email</CardTitle>
        <CardDescription>
          Enter the 6-digit verification code sent to your email address.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          id="verify-email-form"
          className="space-y-4"
          autoComplete="off"
          onSubmit={handleSubmit(onSubmit, () =>
            scrollToFirstError("verify-email-form"),
          )}
          noValidate
        >
          <InputField
            id="verify-email"
            type="email"
            label="Email"
            autoComplete="off"
            placeholder="you@example.com"
            leftIcon={<Mail className="size-4" />}
            error={errors.email?.message}
            {...register("email")}
          />

          <InputField
            id="verify-code"
            type="text"
            inputMode="numeric"
            maxLength={6}
            autoComplete="one-time-code"
            label="Verification Code"
            placeholder="123456"
            leftIcon={<KeyRound className="size-4" />}
            error={errors.code?.message}
            {...register("code")}
          />

          <div className="flex flex-col gap-2">
            <Button type="submit" variant="cta" className="w-full" disabled={isPending}>
              {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
              Verify Email
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={resendMutation.isPending || isPending}
              onClick={() => void handleResend()}
            >
              {resendMutation.isPending ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <RefreshCw className="size-4" />
              )}
              Resend Code
            </Button>
          </div>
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
