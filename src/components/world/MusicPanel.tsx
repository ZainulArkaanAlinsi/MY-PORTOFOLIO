"use client";

import { useState, useSyncExternalStore } from "react";
import { Music, X } from "lucide-react";
import { useApp } from "@/i18n/provider";
import { parseSpotify } from "./spotify";

// Visitors paste their own Spotify link and listen while exploring. Uses the
// official embed: no account connection, no keys, nothing starts by itself.
const KEY = "w-spotify";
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

export function MusicPanel() {
  const { t } = useApp();
  const m = t.world.music;
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [bad, setBad] = useState(false);
  const saved = useSyncExternalStore(subscribe, read, () => "");
  const embed = parseSpotify(saved);
  // Once opened the player stays mounted, so closing the panel keeps the music.
  const [mounted, setMounted] = useState(false);

  return (
    <div className="w-music" data-open={open}>
      <button
        className="w-music__btn"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          setMounted(true);
        }}
      >
        <Music size={16} aria-hidden />
        <span>{m.title}</span>
      </button>

      {mounted && (
        <div className="w-music__panel" role="dialog" aria-label={m.title} hidden={!open}>
          <div className="w-music__head">
            <strong>{m.title}</strong>
            <button onClick={() => setOpen(false)} aria-label={t.world.close}>
              <X size={14} aria-hidden />
            </button>
          </div>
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
              placeholder={m.placeholder}
              aria-label={m.placeholder}
              aria-invalid={bad}
              inputMode="url"
              autoComplete="off"
            />
            <button type="submit">{m.play}</button>
          </form>
          {bad && <p className="w-music__err" role="alert">{m.invalid}</p>}
          {embed ? (
            <iframe
              key={embed.src}
              src={embed.src}
              title="Spotify"
              height={embed.height}
              allow="encrypted-media; clipboard-write; fullscreen; picture-in-picture"
              loading="lazy"
            />
          ) : (
            <p className="w-music__hint">{m.hint}</p>
          )}
        </div>
      )}
    </div>
  );
}
