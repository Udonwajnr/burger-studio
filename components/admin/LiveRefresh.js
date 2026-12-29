"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, BellOff } from "lucide-react";
import { Btn } from "./ui";

const EVERY = 8000;

function chime(ctx) {
  [660, 880].forEach((pitch, i) => {
    const at = ctx.currentTime + i * 0.18;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = pitch;
    gain.gain.setValueAtTime(0.25, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.5);
    osc.connect(gain).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + 0.5);
  });
}

/** Keeps the board current and, if switched on, rings when a new order arrives. */
export function LiveRefresh({ latest }) {
  const router = useRouter();
  const audio = useRef(null);
  const seen = useRef(latest);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    // Keeps running in a background tab, so the bell still rings.
    const timer = setInterval(() => router.refresh(), EVERY);
    return () => clearInterval(timer);
  }, [router]);

  useEffect(() => {
    if (latest > seen.current && sound) chime(audio.current);
    seen.current = latest;
  }, [latest, sound]);

  function toggle() {
    // Browsers only allow sound that starts from a click.
    audio.current ??= new AudioContext();
    if (!sound) {
      audio.current.resume();
      chime(audio.current);
    }
    setSound(!sound);
  }

  const Icon = sound ? Bell : BellOff;
  return (
    <Btn variant="outline" onClick={toggle} aria-pressed={sound}>
      <Icon size={18} aria-hidden /> {sound ? "Bell on" : "Bell off"}
    </Btn>
  );
}
