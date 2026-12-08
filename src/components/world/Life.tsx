"use client";

import { useEffect, useRef, useState } from "react";
import { Cloud, CloudRain, CloudSun, Droplets, Moon, Sparkles, Sun, Sunrise, Sunset } from "lucide-react";
import { useApp } from "@/i18n/provider";
import "./life.css";

export type TimeMode = "morning" | "day" | "golden" | "dusk" | "night";
export type Sky = "clear" | "cloudy" | "rain" | "after";

const TIMES: TimeMode[] = ["morning", "day", "golden", "dusk", "night"];
const SKIES: Sky[] = ["clear", "cloudy", "rain", "after"];

/** Visual preset from the visitor's local clock. Not a live weather or sun model. */
export function timeFromClock(d = new Date()): TimeMode {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h < 5 || h >= 19) return "night";
  if (h < 9) return "morning";
  if (h < 15) return "day";
  if (h < 17.5) return "golden";
  return "dusk";
}


export type Scene = "morning" | "day" | "golden" | "blue" | "night" | "cloudy" | "rain" | "after";
export const SCENES: Scene[] = ["morning", "day", "golden", "blue", "night", "cloudy", "rain", "after"];

/** Which pre-rendered light setup to show for a time + weather choice.
 *  Night and blue hour keep their own lighting whatever the weather. */
export function sceneFor(time: TimeMode, sky: Sky): Scene {
  if (time === "night") return "night";
  if (time === "dusk") return "blue";
  if (sky === "cloudy") return "cloudy";
  if (sky === "rain") return "rain";
  if (sky === "after") return "after";
  return time;
}


// lamps and lit windows in the night render, so they can glow and flicker a little
const LIGHTS: { x: number; y: number; s: number }[] = [
  { x: 19.3, y: 55.2, s: 1 },
  { x: 27.3, y: 70, s: 1 },
  { x: 38.9, y: 68.5, s: 1 },
  { x: 60.4, y: 77.4, s: 1 },
  { x: 61.5, y: 83.3, s: 1 },
  { x: 37.7, y: 43, s: 2.4 },
  { x: 57.8, y: 55.2, s: 2.6 },
  { x: 66.7, y: 71.3, s: 2.8 },
];

/** Light motion on top of the render: a bird now and then (rain lives in Atmosphere).
 *  The water, light and wet ground themselves are in the pre-rendered images. */
export default function WorldLife({ time, sky }: { time: TimeMode; sky: Sky }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const on = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  const bird = (
    <g>
      <path className="wl-bird__wing" d="M-9 0 Q-4 -7 0 0" />
      <path className="wl-bird__wing" d="M0 0 Q4 -7 9 0" />
    </g>
  );

  return (
    <div className="wl" data-scene={sceneFor(time, sky)} data-sky={sky} data-paused={paused ? "" : undefined} aria-hidden>
      <svg className="wl-svg" viewBox="0 0 1600 900" preserveAspectRatio="none">
        <g className="wl-bird">{bird}</g>
        <g className="wl-bird wl-bird--1">{bird}</g>
      </svg>
      <div className="wl-lights">
        {LIGHTS.map((l, i) => (
          <i key={i} style={{ left: `${l.x}%`, top: `${l.y}%`, ["--s" as string]: l.s, animationDelay: `${i * 0.35}s, ${(i * 1.7) % 5}s` }} />
        ))}
        <b className="wl-beacon" />
      </div>
    </div>
  );
}

const TIME_ICON = { morning: Sunrise, day: Sun, golden: Sunset, dusk: Sparkles, night: Moon } as const;
const SKY_ICON = { clear: CloudSun, cloudy: Cloud, rain: CloudRain, after: Droplets } as const;

export function EnvPanel({
  time,
  autoOn,
  sky,
  setTime,
  setSky,
}: {
  time: TimeMode;
  autoOn: boolean;
  sky: Sky;
  setTime: (t: TimeMode | "auto") => void;
  setSky: (s: Sky) => void;
}) {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const e = t.world.env;

  // close on a click anywhere else, or Escape
  useEffect(() => {
    if (!open) return;
    const down = (ev: PointerEvent) => {
      if (!box.current?.contains(ev.target as Node)) setOpen(false);
    };
    const key = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", down);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("keydown", key);
    };
  }, [open]);
  const Icon = TIME_ICON[time];

  return (
    <div className="w-env" ref={box}>
      <button
        className="w-env__btn"
        aria-expanded={open}
        aria-controls="w-env-panel"
        onClick={() => setOpen((v) => !v)}
      >
        <Icon size={16} aria-hidden />
        <span>{e.title}</span>
      </button>

      {open && (
        <div className="w-env__panel" id="w-env-panel" role="group" aria-label={e.title}>
          <p className="w-env__label">{e.time}</p>
          <div className="w-env__row">
            <button aria-pressed={autoOn} onClick={() => setTime("auto")}>
              {e.auto}
            </button>
            {TIMES.map((m) => {
              const I = TIME_ICON[m];
              return (
                <button key={m} aria-pressed={!autoOn && time === m} onClick={() => setTime(m)}>
                  <I size={14} aria-hidden />
                  {e.times[m]}
                </button>
              );
            })}
          </div>
          <p className="w-env__label">{e.weather}</p>
          <div className="w-env__row">
            {SKIES.map((s) => {
              const I = SKY_ICON[s];
              return (
                <button key={s} aria-pressed={sky === s} onClick={() => setSky(s)}>
                  <I size={14} aria-hidden />
                  {e.skies[s]}
                </button>
              );
            })}
          </div>
          <p className="w-env__note">{e.note}</p>
        </div>
      )}
    </div>
  );
}
