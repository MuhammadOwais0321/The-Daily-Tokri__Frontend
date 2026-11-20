import { PageHeader } from "@/components/shared/PageHeader";
import { ForgotPasswordForm } from "./(components)/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-12">
      <PageHeader
        title="Reset Access"
        description="Request a verification code to reset your password."
      />
      <ForgotPasswordForm />
    </main>
  );
}
