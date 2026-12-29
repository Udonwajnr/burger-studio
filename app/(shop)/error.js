"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function ErrorPage({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[80svh] flex-col items-start justify-center gap-6 px-5 pt-28 md:px-8">
      <h1 className="display max-w-[12ch] text-[clamp(3rem,9vw,8rem)] text-crust">This page fell apart</h1>
      <p className="text-lg">Your bag is safe. Load the page again, or go back to the menu.</p>
      <div className="flex gap-3">
        <Button onClick={() => retry()}>Try again</Button>
        <Button href="/menu" variant="outline">See the menu</Button>
      </div>
    </div>
  );
}
