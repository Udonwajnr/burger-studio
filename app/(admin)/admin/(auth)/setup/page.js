import { connection } from "next/server";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/admin/AuthForm";
import { hasAdmins } from "@/lib/server/auth";
import { setup } from "../../actions";

export const metadata = { title: "Create your account" };

// Always read fresh, so opening this page waits for the server.
export const instant = false;

export default async function SetupPage() {
  await connection();
  if (process.env.NODE_ENV !== "development" || hasAdmins()) redirect("/admin/login");
  return (
    <>
      <h1 className="mt-7 font-display text-3xl text-crust">Create your account</h1>
      <p className="mb-6 mt-2">This is the first sign-in for the shop, so it will be the owner&apos;s account.</p>
      <AuthForm
        action={setup}
        submit="Create account"
        fields={[
          { label: "Your name", name: "name", autoComplete: "name" },
          { label: "Email", name: "email", type: "email", autoComplete: "username" },
          { label: "Password", name: "password", type: "password", autoComplete: "new-password", minLength: 10, hint: "At least 10 characters." },
        ]}
      />
    </>
  );
}
