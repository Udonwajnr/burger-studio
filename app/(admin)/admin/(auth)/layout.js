import { Logo } from "@/components/ui/Logo";

export default function AuthLayout({ children }) {
  return (
    <main className="grid min-h-svh place-items-center bg-cheese p-4">
      <div className="w-full max-w-md rounded-2xl bg-paper p-6 sm:p-9">
        <Logo className="text-crust" />
        {children}
      </div>
    </main>
  );
}
