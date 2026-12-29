import { redirect } from "next/navigation";
import { AuthForm } from "@/components/admin/AuthForm";
import { getAdmin, hasAdmins } from "@/lib/server/auth";
import { login } from "../../actions";

export const metadata = { title: "Sign in" };

// Always read fresh, so opening this page waits for the server.
export const instant = false;

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  if (!hasAdmins()) {
    if (process.env.NODE_ENV === "development") redirect("/admin/setup");
    return <p className="mt-6">There are no admin accounts yet. On the server, run <code className="font-semibold">npm run admin:create</code>, then come back.</p>;
  }
  return (
    <>
      <h1 className="mb-6 mt-7 font-display text-3xl text-crust">Sign in</h1>
      <AuthForm
        action={login}
        submit="Sign in"
        fields={[
          { label: "Email", name: "email", type: "email", autoComplete: "username" },
          { label: "Password", name: "password", type: "password", autoComplete: "current-password" },
        ]}
      />
    </>
  );
}
