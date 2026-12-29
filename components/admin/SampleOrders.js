"use client";

import { useTransition } from "react";
import { clearSamples, loadSamples } from "@/app/(admin)/admin/actions";
import { Btn } from "./ui";

export function SampleOrders({ present }) {
  const [pending, start] = useTransition();
  return (
    <Btn variant="outline" disabled={pending} onClick={() => start(present ? clearSamples : loadSamples)}>
      {present ? "Remove sample orders" : "Load sample orders"}
    </Btn>
  );
}
