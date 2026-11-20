import { Suspense } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { VerifyEmailForm } from "./(components)/VerifyEmailForm";

export default function VerifyEmailPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-12">
      <PageHeader
        title="Email Verification"
        description="Activate your customer account before signing in."
      />
      <Suspense fallback={<Skeleton className="h-80 w-full rounded-lg" />}>
        <VerifyEmailForm />
      </Suspense>
    </main>
  );
}
