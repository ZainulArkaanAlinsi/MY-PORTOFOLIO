"use client";

import { useEffect, useState } from "react";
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

/* All coordinates below are in pixels of the 1344x768 island render, so they
   stay attached to the buildings at every zoom and screen size. */

// Soft warm window glows (x, y), grouped by building. Only visible at dusk and night.
const range = (from: number, to: number, step: number) => {
  const out: number[] = [];
  for (let v = from; v <= to; v += step) out.push(v);
  return out;
};
const tower = [
  ...range(172, 372, 25).flatMap((y, r) => [388, 404, 420].map((x) => [x, y + x * 0.03, (r + x) % 3] as const)),
  ...range(160, 372, 25).flatMap((y, r) => [452, 467, 482].map((x) => [x, y - x * 0.03 + 12, (r * 2 + x) % 3] as const)),
];
const others: ReadonlyArray<readonly [number, number, number]> = [
  // office with the brown roof
  [524, 288, 0], [548, 277, 1], [572, 268, 2], [596, 262, 0], [526, 308, 1], [550, 297, 2], [574, 290, 0],
  // glass block behind it
  [674, 204, 1], [692, 208, 2], [674, 228, 0], [692, 231, 1],
  // solar building
  [732, 302, 2], [750, 313, 0], [768, 323, 1], [786, 333, 2], [736, 322, 1], [756, 333, 0],
  // white house
  [724, 424, 0], [742, 433, 1], [760, 442, 2], [778, 452, 0], [804, 446, 1], [822, 440, 2], [842, 431, 0], [860, 421, 1],
  // work building
  [914, 367, 2], [930, 374, 0], [946, 382, 1], [962, 390, 2], [914, 387, 0], [930, 394, 1], [946, 402, 2],
  // verandas
  [652, 503, 1], [690, 514, 0],
];
const lamps: ReadonlyArray<readonly [number, number]> = [
  [412, 393], [465, 450], [582, 507], [657, 557], [707, 453], [655, 258],
];

// Sparse star field in the sky, only at night.
const stars = Array.from({ length: 22 }, (_, i) => {
  const x = (i * 197 + 83) % 1300;
  const y = (i * 71 + 23) % 230;
  return { x, y, r: 0.9 + ((i * 7) % 5) * 0.35, d: (i * 0.37) % 4 };
});

// Water outline: everything that is sea, so the shimmer never crosses the island.
const SEA = "M0 300 L208 300 L196 430 L640 730 L1170 400 L1344 385 L1344 768 L0 768 Z";

// Foam lines that follow the real shoreline in the render.
const FOAM = [
  "M172 450 Q 215 482 262 514 T 350 562 T 470 626 T 556 678",
  "M646 738 Q 720 716 804 706",
  "M958 566 Q 1010 532 1082 502",
  "M1104 462 Q 1150 441 1196 426",
];

// Puddles on the road, only after rain.
const PUDDLES: ReadonlyArray<readonly [number, number]> = [
  [420, 452], [505, 508], [570, 546], [655, 584], [715, 604],
];

function Bike({ flip }: { flip?: boolean }) {
  return (
    <g transform={`rotate(${flip ? 150 : 28}) scale(${flip ? -1 : 1} 1)`}>
      <ellipse cx="0" cy="6" rx="9" ry="2" fill="rgba(0,0,0,.25)" />
      <circle cx="-6" cy="3.5" r="2.6" fill="#1d1d1b" />
      <circle cx="6" cy="3.5" r="2.6" fill="#1d1d1b" />
      <path d="M-6 3.5 L-1 -1 L4 -1 L6 3.5 M-1 -1 L-3 -4 M4 -1 L5 -4" stroke="#5b5b57" strokeWidth="1.3" fill="none" />
      <rect x="-4" y="-4.5" width="8" height="3" rx="1" fill="#c8462f" />
      <circle cx="0" cy="-8.5" r="2" fill="#e8b98a" />
      <path d="M-2.4 -9.2 Q0 -12.4 2.4 -9.2Z" fill="#2a4d8f" />
      <path d="M-2 -6.5 L-3 -2 M2 -6.5 L3 -2" stroke="#2f3a4a" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}

export default function WorldLife({ time, sky }: { time: TimeMode; sky: Sky }) {
  const [paused, setPaused] = useState(false);

  // Nothing animates while the tab is hidden.
  useEffect(() => {
    const on = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  return (
    <div className="wl" data-time={time} data-sky={sky} data-paused={paused ? "" : undefined} aria-hidden>
      <svg className="wl-svg wl-under" viewBox="0 0 1344 768" preserveAspectRatio="none">
        <defs>
          <clipPath id="wl-sea">
            <path d={SEA} />
          </clipPath>
          <filter id="wl-soft" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="1.6" />
          </filter>
          <pattern id="wl-ripple-a" width="83" height="57" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
            <path d="M0 8 Q 11 3 23 8 T 46 8" stroke="#fff" strokeWidth="1.3" fill="none" opacity=".9" />
            <path d="M-11 24 Q 0 19 12 24 T 35 24" stroke="#fff" strokeWidth="1" fill="none" opacity=".6" />
          </pattern>
          <pattern id="wl-ripple-b" width="131" height="89" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
            <path d="M0 12 Q 17 5 35 12 T 70 12" stroke="#fff" strokeWidth="1.1" fill="none" opacity=".8" />
            <path d="M-20 34 Q -3 27 15 34 T 50 34" stroke="#fff" strokeWidth=".9" fill="none" opacity=".5" />
          </pattern>
        </defs>

        {/* sea shimmer: two ripple layers drifting at different speeds */}
        <g clipPath="url(#wl-sea)">
          <rect className="wl-ripple wl-ripple--a" x="-300" y="-300" width="2000" height="1400" fill="url(#wl-ripple-a)" />
          <rect className="wl-ripple wl-ripple--b" x="-300" y="-300" width="2000" height="1400" fill="url(#wl-ripple-b)" />
          <ellipse className="wl-glint" cx="900" cy="650" rx="260" ry="110" fill="url(#wl-glintgrad)" />
        </g>

        {/* shoreline foam */}
        <g className="wl-foam" filter="url(#wl-soft)">
          {FOAM.map((d, i) => (
            <path key={d} d={d} style={{ animationDelay: `${-i * 1.7}s` }} />
          ))}
        </g>

        {/* puddles, only after rain */}
        <g className="wl-puddles">
          {PUDDLES.map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(30)`}>
              <ellipse rx="15" ry="4.2" fill="rgba(205,225,240,.55)" />
              <ellipse rx="9" ry="1.6" cy="-.4" fill="rgba(255,255,255,.7)" />
            </g>
          ))}
        </g>

        {/* a fishing boat crossing the left water now and then */}
        <g className="wl-boat">
          <g className="wl-boat__bob">
            <path d="M-34 5 Q-6 3 -26 6" stroke="#fff" strokeWidth="2.4" opacity=".6" fill="none" filter="url(#wl-soft)" />
            <path d="M-17 1 Q2 11 24 -4 L19 -8 Q2 3 -13 -6Z" fill="#6a4426" />
            <path d="M-13 -6 Q2 3 19 -8 L17 -9 Q2 0 -12 -8Z" fill="#8c6238" />
            <rect x="-4" y="-13" width="9" height="6" rx="1" fill="#3f8f93" />
            <path d="M-2 -13 L-2 -22" stroke="#4a3320" strokeWidth="1.2" />
            <path d="M-21 3 L-31 1 M-21 8 L-31 8" stroke="#4a3320" strokeWidth=".9" />
          </g>
        </g>

        {/* motorbikes on the main road, one each way */}
        <g className="wl-bike wl-bike--fwd">
          <Bike />
        </g>
        <g className="wl-bike wl-bike--back">
          <Bike flip />
        </g>

        {/* a pedestrian on the roadside */}
        <g className="wl-walker">
          <g className="wl-walker__bob">
            <ellipse cx="0" cy="1.5" rx="3.6" ry="1.1" fill="rgba(0,0,0,.25)" />
            <path d="M-1.2 -3 L-1.6 1.2 M1.2 -3 L1.6 1.2" stroke="#2b3345" strokeWidth="1.5" strokeLinecap="round" />
            <rect x="-2.4" y="-9" width="4.8" height="6.4" rx="1.6" fill="#d9a441" />
            <circle cx="0" cy="-11.3" r="2.1" fill="#e2b48b" />
            <path d="M-2.2 -12.2 Q0 -14.6 2.2 -12.2Z" fill="#2b2118" />
          </g>
        </g>

        {/* seabirds */}
        <g className="wl-birds">
          {[0, 1, 2].map((i) => (
            <g key={i} className={`wl-bird wl-bird--${i}`}>
              <path className="wl-bird__wing" d="M-6.5 0 Q-3.2 -4.4 0 0 Q3.2 -4.4 6.5 0" />
            </g>
          ))}
        </g>
      </svg>

      <div className="wl-tint wl-tint--time" />
      <div className="wl-tint wl-tint--sky" />

      <svg className="wl-svg wl-over" viewBox="0 0 1344 768" preserveAspectRatio="none">
        <defs>
          <radialGradient id="wl-glintgrad">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="wl-glow">
            <stop offset="0" stopColor="#ffe3a3" stopOpacity="1" />
            <stop offset=".45" stopColor="#ffb85a" stopOpacity=".55" />
            <stop offset="1" stopColor="#ff9a2e" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="wl-lamp">
            <stop offset="0" stopColor="#fff1c4" stopOpacity=".95" />
            <stop offset=".4" stopColor="#ffd37a" stopOpacity=".4" />
            <stop offset="1" stopColor="#ffbb55" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g className="wl-stars">
          {stars.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" style={{ animationDelay: `${-s.d}s` }} />
          ))}
        </g>

        <g className="wl-lights">
          {[...tower, ...others].map(([x, y, g], i) => (
            <circle key={i} className={`wl-win wl-win--${g}`} cx={x} cy={y} r="6.5" fill="url(#wl-glow)" />
          ))}
          {lamps.map(([x, y]) => (
            <circle key={x} className="wl-lamp" cx={x} cy={y} r="16" fill="url(#wl-lamp)" />
          ))}
        </g>
      </svg>

      <div className="wl-clouds">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="wl-sheen" />
      <div className="wl-rain">
        <i />
        <i />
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
  const e = t.world.env;
  const Icon = TIME_ICON[time];

  return (
    <div className="w-env">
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
