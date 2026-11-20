import { PageHeader } from "@/components/shared/PageHeader";
import { LoginForm } from "./(components)/LoginForm";

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-12">
      <PageHeader title="Welcome Back" description="Access your The-Daily-Tokri account." />
      <LoginForm />
    </main>
  );
}
