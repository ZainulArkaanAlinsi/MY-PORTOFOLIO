"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useApp } from "@/i18n/provider";
import type { DistrictId } from "@/data/world";
import { LivingPhoto } from "./LivingPhoto";

// A cut-out of the owner who greets visitors, strolls along the bottom of the
// scene and says something about the place they opened. It is a photo, not a
// 3D model: LivingPhoto puppets it (breathing, blink, mouth, head, walk).
const SPOTS = [58, 72, 84, 66]; // percent from the left edge of the scene

export function Guide({ section, still }: { section: Exclude<DistrictId, "home">; still: boolean }) {
  const { t, lang } = useApp();
  const g = t.world.guide;
  const lines = g.lines[section];
  const [step, setStep] = useState({ section, line: 0, spot: 0, walking: false, hop: 0 });
  const [gone, setGone] = useState(false);
  // a new place restarts the conversation
  if (step.section !== section) setStep({ ...step, section, line: 0 });

  useEffect(() => {
    if (still || gone) return;
    let stop = 0;
    const stroll = window.setInterval(() => {
      if (document.hidden) return;
      setStep((s) => ({ ...s, spot: (s.spot + 1) % SPOTS.length, line: (s.line + 1) % 3, walking: true }));
      stop = window.setTimeout(() => setStep((s) => ({ ...s, walking: false })), 2600);
    }, 8000);
    return () => {
      window.clearInterval(stroll);
      window.clearTimeout(stop);
    };
  }, [still, gone]);

  if (gone) return null;
  return (
    <div className="w-guide" style={{ left: `${lang === "ar" ? 100 - SPOTS[step.spot] : SPOTS[step.spot]}%` }} data-walking={step.walking}>
      <div className="w-guide__bubble" role="status">
        <p key={`${section}-${step.line}`}>{lines[step.line % lines.length]}</p>
        <button onClick={() => setGone(true)} aria-label={t.world.close}>
          <X size={12} aria-hidden />
        </button>
      </div>
      <button
        className="w-guide__body"
        aria-label={g.next}
        onClick={() => setStep((s) => ({ ...s, line: (s.line + 1) % lines.length, hop: s.hop + 1 }))}
      >
        <LivingPhoto walking={step.walking} speech={lines[step.line % lines.length]} hop={step.hop} still={still} />
        <span className="w-guide__shadow" aria-hidden />
      </button>
    </div>
  );
}
