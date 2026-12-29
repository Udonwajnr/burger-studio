"use client";

import { Printer } from "lucide-react";
import { Btn } from "./ui";

export function PrintButton() {
  return <Btn variant="outline" onClick={() => window.print()}><Printer size={18} aria-hidden /> Print ticket</Btn>;
}
