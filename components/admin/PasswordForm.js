"use client";

import { useActionState } from "react";
import { changePassword } from "@/app/(admin)/admin/actions";
import { Btn, FormStatus, Labelled, inputClass } from "./ui";

export function PasswordForm() {
  const [state, act, pending] = useActionState(changePassword, {});
  return (
    <form action={act} className="space-y-4">
      <Labelled label="Current password"><input name="current" type="password" required autoComplete="current-password" className={inputClass} /></Labelled>
      <Labelled label="New password" hint="At least 10 characters."><input name="next" type="password" required minLength={10} autoComplete="new-password" className={inputClass} /></Labelled>
      <Btn type="submit" disabled={pending}>Change password</Btn>
      <FormStatus state={state} savedText="Password changed" />
    </form>
  );
}
