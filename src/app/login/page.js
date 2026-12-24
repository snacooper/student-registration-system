import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { HOME } from "@/lib/roles";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect(HOME[user.role]);
  return (
    <main className="mx-auto w-full max-w-sm px-4 py-20">
      <h1 className="mb-6 text-2xl font-semibold">Student registration</h1>
      <LoginForm />
    </main>
  );
}
