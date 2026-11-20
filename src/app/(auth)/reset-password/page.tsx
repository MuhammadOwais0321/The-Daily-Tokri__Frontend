import { Suspense } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { ResetPasswordForm } from "./(components)/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-12">
      <PageHeader
        title="Reset Password"
        description="Complete your password reset with the verification code."
      />
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-lg" />}>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}
