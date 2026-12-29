import { Button } from "@/components/ui/Button";

export function NotOnMenu() {
  return (
    <div className="flex min-h-[80svh] flex-col items-start justify-center gap-6 px-5 pt-28 md:px-8">
      <h1 className="display text-[clamp(3rem,10vw,9rem)] text-crust">That&apos;s not on the menu</h1>
      <p className="text-lg">The page you were after doesn&apos;t exist, or it moved.</p>
      <Button href="/menu">See the menu</Button>
    </div>
  );
}
