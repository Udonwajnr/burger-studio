"use client";

import { useTransition } from "react";
import { updateOrder } from "@/app/(admin)/admin/actions";
import { Btn } from "./ui";

export function StatusButton({ number, status, confirmText, children, ...props }) {
  const [pending, start] = useTransition();
  return (
    <Btn
      disabled={pending}
      onClick={() => {
        if (confirmText && !window.confirm(confirmText)) return;
        start(async () => {
          await updateOrder(number, status);
        });
      }}
      {...props}
    >
      {children}
    </Btn>
  );
}
