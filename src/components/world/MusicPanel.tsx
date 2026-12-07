"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Music, X } from "lucide-react";
import { useApp } from "@/i18n/provider";
import { parseSpotify } from "./spotify";

// Visitors paste their own Spotify link and listen while exploring. Uses the
// official embed: no account connection, no keys, nothing starts by itself.
const KEY = "w-spotify";
const NUDGE = "w-music-nudge";
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const read = () => {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
};
const write = (value: string) => {
  try {
    localStorage.setItem(KEY, value);
  } catch {}
  listeners.forEach((l) => l());
};
const seenNudge = () => {
  try {
    return localStorage.getItem(NUDGE) === "1";
  } catch {
    return true;
  }
};
const markNudge = () => {
  try {
    localStorage.setItem(NUDGE, "1");
  } catch {}
};

/** Equaliser bars: still when idle, moving while a song is loaded. */
function Bars({ on }: { on: boolean }) {
  return (
    <span className="w-eq" data-on={on} aria-hidden>
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

export function MusicPanel() {
  const { t } = useApp();
  const m = t.world.music;
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [bad, setBad] = useState(false);
  const [nudge, setNudge] = useState(false);
  const saved = useSyncExternalStore(subscribe, read, () => "");
  const embed = parseSpotify(saved);
  // Once opened the player stays mounted, so closing the panel keeps the music.
  const [mounted, setMounted] = useState(false);

  // First visit only: a small callout so people know the button plays their own music.
  useEffect(() => {
    if (seenNudge() || read()) return;
    const show = window.setTimeout(() => setNudge(true), 4500);
    const hide = window.setTimeout(() => {
      setNudge(false);
      markNudge();
    }, 16000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  const toggle = () => {
    setOpen(!open);
    setMounted(true);
    setNudge(false);
    markNudge();
  };

  return (
    <div className="w-music" data-open={open}>
      <button className="w-music__btn" aria-expanded={open} data-playing={!!embed} onClick={toggle}>
        <span className="w-music__disc" aria-hidden>
          <Music size={15} />
        </span>
        <span className="w-music__txt">
          <strong>{embed ? m.playing : m.cta}</strong>
          <small>Spotify</small>
        </span>
        <Bars on={!!embed} />
      </button>

      {mounted && (
        <div className="w-music__panel" role="dialog" aria-label={m.title} hidden={!open}>
          <div className="w-music__head">
            <span className="w-music__disc" aria-hidden>
              <Music size={15} />
            </span>
            <strong>{m.title}</strong>
            <button onClick={() => setOpen(false)} aria-label={t.world.close}>
              <X size={14} aria-hidden />
            </button>
          </div>

          {embed && (
            <iframe
              key={embed.src}
              src={embed.src}
              title="Spotify"
              height={embed.height}
              allow="encrypted-media; clipboard-write; fullscreen; picture-in-picture"
              loading="lazy"
            />
          )}

          {!embed && (
            <ol className="w-music__steps">
              {m.steps.map((step, n) => (
                <li key={step}>
                  <b>{n + 1}</b>
                  {step}
                </li>
              ))}
            </ol>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!parseSpotify(text)) return setBad(true);
              setBad(false);
              write(text.trim());
              setText("");
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={embed ? m.change : m.placeholder}
              aria-label={m.placeholder}
              aria-invalid={bad}
              inputMode="url"
              autoComplete="off"
            />
            <button type="submit">{m.play}</button>
          </form>
          {bad && (
            <p className="w-music__err" role="alert">
              {m.invalid}
            </p>
          )}
          <p className="w-music__hint">{m.hint}</p>
        </div>
      )}
      {/* the column is reversed, so this sits above the button */}
      {nudge && !open && (
        <div className="w-music__nudge" role="status">
          <p>{m.nudge}</p>
          <button
            onClick={() => {
              setNudge(false);
              markNudge();
            }}
            aria-label={t.world.close}
          >
            <X size={12} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
