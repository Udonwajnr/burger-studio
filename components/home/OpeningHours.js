"use client";

import { useSyncExternalStore } from "react";
import { DAYS, clock, openStatus } from "@/lib/site";

function subscribe(update) {
  const timer = setInterval(update, 20000);
  return () => clearInterval(timer);
}

// The current minute is only known in the browser, so the server renders plain hours.
const useMinute = () => useSyncExternalStore(subscribe, () => Math.floor(Date.now() / 60000), () => null);

export function OpeningHours({ hours, timeZone }) {
  const minute = useMinute();
  const status = minute === null ? null : openStatus(new Date(minute * 60000), { hours, timeZone });

  return (
    <div>
      <p className="flex min-h-8 items-center gap-3 font-display text-xl text-crust">
        {status && (
          <>
            <span className={`size-3.5 shrink-0 rounded-full border-2 border-crust ${status.open ? "bg-crust" : ""}`} aria-hidden />
            {status.text}
          </>
        )}
      </p>
      <table className="mt-5 w-full max-w-md text-lg">
        <caption className="sr-only">Opening hours</caption>
        <tbody>
          {hours.map(({ open, close, closed }, i) => (
            <tr key={DAYS[i]} className={status?.day === i ? "font-bold text-crust" : ""}>
              <th scope="row" className="py-1.5 text-left [font-weight:inherit]">{DAYS[i]}</th>
              <td className="py-1.5 text-right tabular-nums">{closed ? "Closed" : `${clock(open)} to ${clock(close)}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
