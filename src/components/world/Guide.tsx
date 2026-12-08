"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useApp } from "@/i18n/provider";
import type { DistrictId } from "@/data/world";
import { Avatar3D } from "./Avatar3D";

// The owner as a small 3D game character who greets visitors, strolls along the
// bottom of the scene and says something about the place they opened.
const SPOTS = [58, 72, 84, 66]; // percent from the left edge of the scene

export function Guide({ section, still }: { section: Exclude<DistrictId, "home">; still: boolean }) {
  const { t, lang } = useApp();
  const g = t.world.guide;
  // section lines first; clicking on keeps going into a few facts about me
  const lines = [...g.lines[section], ...g.facts];
  const base = g.lines[section].length;
  const [step, setStep] = useState({ section, line: 0, spot: 0, prev: 0, walking: false, hop: 0 });
  const [gone, setGone] = useState(false);
  // a new place restarts the conversation
  if (step.section !== section) setStep({ ...step, section, line: 0 });

  useEffect(() => {
    if (still || gone) return;
    let stop = 0;
    const stroll = window.setInterval(() => {
      if (document.hidden) return;
      setStep((s) => ({ ...s, prev: s.spot, spot: (s.spot + 1) % SPOTS.length, line: (s.line + 1) % base, walking: true }));
      stop = window.setTimeout(() => setStep((s) => ({ ...s, walking: false })), 2600);
    }, 8000);
    return () => {
      window.clearInterval(stroll);
      window.clearTimeout(stop);
    };
  }, [still, gone, base]);

  // which way the stroll goes on screen (mirrored for Arabic)
  const dir = ((SPOTS[step.spot] >= SPOTS[step.prev]) !== (lang === "ar") ? 1 : -1) as 1 | -1;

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
        <Avatar3D walking={step.walking} dir={dir} hop={step.hop} talk={lines[step.line % lines.length]} still={still} />
        <span className="w-guide__shadow" aria-hidden />
      </button>
    </div>
  );
}
