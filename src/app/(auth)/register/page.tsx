import { PageHeader } from "@/components/shared/PageHeader";
import { RegisterForm } from "./(components)/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-12">
      <PageHeader
        title="Join The-Daily-Tokri"
        description="Create your customer account to start shopping."
      />
      <RegisterForm />
    </main>
  );
}
