import { Button } from "@/components/ui/Button";

export function EmptyState({ title, text }) {
  return (
    <div className="flex min-h-[80svh] flex-col items-start justify-center gap-6 px-5 pt-28 md:px-8">
      <h1 className="display max-w-[12ch] text-[clamp(3rem,9vw,8rem)] text-crust">{title}</h1>
      <p className="text-lg">{text}</p>
      <Button href="/menu">See the menu</Button>
    </div>
  );
}
