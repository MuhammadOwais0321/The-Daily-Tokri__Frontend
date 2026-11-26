"use client";

import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CreditCard,
  LoaderCircle,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { InputField } from "@/components/shared/InputField";
import { useMockCompletePayment } from "@/services/payments/mutations";
import type { IInitiatePaymentResponse } from "@/services/payments/types";

export interface MockPaymentPanelProps {
  payment: IInitiatePaymentResponse;
  paymentExpiresAt?: string | null;
  onPaymentSucceeded?: (orderId: string) => void;
  onCancelOrderClick?: () => void;
  cancelDisabled?: boolean;
}

function formatRemaining(ms: number): string {
  if (ms <= 0) return "00:00";
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function MockPaymentPanel({
  payment,
  paymentExpiresAt,
  onPaymentSucceeded,
  onCancelOrderClick,
  cancelDisabled = false,
}: MockPaymentPanelProps) {
  const mockCompleteMutation = useMockCompletePayment();
  const [failureReason, setFailureReason] = React.useState("");
  const [statusOverride, setStatusOverride] = React.useState<{
    paymentId: string;
    status: IInitiatePaymentResponse["status"];
  } | null>(null);
  const [nowMs, setNowMs] = React.useState(() => Date.now());

  const lastStatus =
    statusOverride?.paymentId === payment.paymentId
      ? statusOverride.status
      : payment.status;

  React.useEffect(() => {
    if (!paymentExpiresAt) return;
    const interval = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [paymentExpiresAt]);

  const expiresMs = paymentExpiresAt ? new Date(paymentExpiresAt).getTime() : null;
  const remainingMs = expiresMs ? Math.max(0, expiresMs - nowMs) : null;
  const isExpired = remainingMs !== null && remainingMs <= 0;
  const isPaid = lastStatus === "PAID";
  const isActionDisabled = mockCompleteMutation.isPending || isPaid || isExpired;

  const handleSimulate = async (outcome: "succeeded" | "failed") => {
    const result = await mockCompleteMutation.mutateAsync({
      paymentId: payment.paymentId,
      payload: {
        outcome,
        ...(outcome === "failed" && failureReason.trim()
          ? { failureReason: failureReason.trim() }
          : {}),
      },
    });
    setStatusOverride({ paymentId: payment.paymentId, status: result.status });
    if (result.status === "PAID") {
      onPaymentSucceeded?.(result.orderId);
    }
  };

  return (
    <Card className="border-primary/30">
      <CardHeader className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
              <CreditCard className="size-5" />
            </span>
            <div>
              <CardTitle className="text-lg">Mock Payment Gateway</CardTitle>
              <CardDescription>
                Order #{payment.orderNumber} — Simulated card checkout
              </CardDescription>
            </div>
          </div>
          <StatusBadge status={lastStatus} />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid gap-3 rounded-lg border border-border bg-muted/40 p-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Amount Due</p>
            <p className="text-xl font-bold text-foreground">£{payment.amount}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs text-muted-foreground">Gateway Reference</p>
            <p className="truncate font-mono text-xs text-foreground">
              {payment.gatewayRef}
            </p>
          </div>
        </div>

        {remainingMs !== null ? (
          <div
            className={
              isExpired
                ? "flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
                : "flex items-center gap-2 rounded-md border border-border bg-status-warning/60 px-3 py-2 text-xs text-status-warning-foreground"
            }
          >
            <Clock className="size-4 shrink-0" />
            {isExpired ? (
              <span>
                The 5-minute payment window has expired. Your order may be
                auto-cancelled shortly.
              </span>
            ) : (
              <span>
                Complete payment within{" "}
                <strong className="font-mono">{formatRemaining(remainingMs)}</strong>{" "}
                before unpaid stock is automatically released.
              </span>
            )}
          </div>
        ) : null}

        {lastStatus === "FAILED" ? (
          <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-semibold">Previous payment attempt failed</p>
              <p>
                Your order is still reserved while within the payment window. You
                can retry payment below or cancel the order.
              </p>
            </div>
          </div>
        ) : null}

        {isPaid ? (
          <div className="flex items-center gap-2 rounded-md border border-primary/30 bg-status-success p-3 text-sm text-status-success-foreground">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>Payment confirmed! Redirecting to your order summary...</span>
          </div>
        ) : (
          <div className="space-y-3 rounded-lg border border-border p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-primary" />
              <span>
                Test environment: simulate a gateway webhook outcome below.
              </span>
            </div>

            <InputField
              id="mock-failure-reason"
              label="Optional Failure Reason (only used when simulating failure)"
              placeholder="e.g. Insufficient funds"
              maxLength={255}
              value={failureReason}
              disabled={isActionDisabled}
              onChange={(e) => setFailureReason(e.target.value)}
            />
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-2 sm:flex-row sm:justify-between">
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Button
            type="button"
            variant="cta"
            disabled={isActionDisabled}
            onClick={() => handleSimulate("succeeded")}
          >
            {mockCompleteMutation.isPending &&
            mockCompleteMutation.variables?.payload.outcome === "succeeded" ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <CheckCircle2 className="size-4" />
            )}
            Simulate Payment Success
          </Button>
          <Button
            type="button"
            variant="outline"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            disabled={isActionDisabled}
            onClick={() => handleSimulate("failed")}
          >
            {mockCompleteMutation.isPending &&
            mockCompleteMutation.variables?.payload.outcome === "failed" ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <XCircle className="size-4" />
            )}
            Simulate Failure
          </Button>
        </div>

        {onCancelOrderClick ? (
          <Button
            type="button"
            variant="ghost"
            disabled={mockCompleteMutation.isPending || cancelDisabled || isPaid}
            onClick={onCancelOrderClick}
          >
            Cancel Order
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  );
}
