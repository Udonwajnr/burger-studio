"use client";

import { useState, useTransition } from "react";
import { checkCode } from "@/app/(shop)/actions";
import { promoText } from "@/lib/order";
import { setPromo } from "@/lib/store";
import { useBag } from "./ShopProvider";

export function PromoField({ method }) {
  const { promo, totals } = useBag();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  if (promo) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg bg-cheese px-4 py-2 text-char">
        <p className="text-sm">
          <strong>{promo.code}</strong>: {promoText(promo).toLowerCase()}. {totals(method).needs}
        </p>
        <button type="button" onClick={() => setPromo(null)} className="min-h-11 text-sm font-semibold underline underline-offset-4">
          Remove
        </button>
      </div>
    );
  }

  function submit() {
    if (!code.trim()) return;
    start(async () => {
      try {
        const found = await checkCode(code);
        if (found) setPromo(found);
        setError(found ? "" : "That code isn't active. Check the spelling.");
        if (found) setCode("");
      } catch {
        setError("We couldn't check that code. Try again.");
      }
    });
  }

  return (
    <div>
      <label htmlFor="promo" className="mb-1.5 block text-sm font-semibold">Offer code</label>
      <div className="flex gap-2">
        <input
          id="promo"
          value={code}
          maxLength={40}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            submit();
          }}
          aria-invalid={!!error}
          aria-describedby="promo-error"
          autoComplete="off"
          className="h-12 min-w-0 flex-1 rounded-lg border-2 border-crust/40 bg-paper px-3 uppercase focus:border-crust"
        />
        <button type="button" onClick={submit} disabled={pending} className="h-12 rounded-lg border-2 border-crust px-4 font-bold text-crust hover:bg-crust hover:text-cream disabled:opacity-50">
          Apply
        </button>
      </div>
      <p id="promo-error" role="status" className="mt-1.5 text-sm font-semibold text-crust">{error}</p>
    </div>
  );
}
