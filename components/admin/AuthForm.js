"use client";

import { useActionState } from "react";
import { Btn, Labelled, inputClass } from "./ui";

/** `fields` is a list of input props plus a label. */
export function AuthForm({ action, fields, submit }) {
  const [state, act, pending] = useActionState(action, {});
  return (
    <form action={act} className="space-y-4">
      {fields.map(({ label, hint, ...field }) => (
        <Labelled key={field.name} label={label} hint={hint}>
          <input required defaultValue={field.type === "password" ? undefined : state[field.name]} className={inputClass} {...field} />
        </Labelled>
      ))}
      <p role="alert" className="font-semibold text-crust">{state.error}</p>
      <Btn type="submit" disabled={pending} className="w-full">{pending ? "One moment" : submit}</Btn>
    </form>
  );
}
