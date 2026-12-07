"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useApp } from "@/i18n/provider";
import { ORDER, type IslandId } from "./layout";
import type { Focus, Look, World3D as Engine } from "./engine";
import "./world3d.css";

type Props = {
  focus: Focus;
  look: Look;
  reduced: boolean;
  panel: { side: "left" | "right" | null; width: number };
  onSelect: (id: IslandId) => void;
};

/** The island world. Loads the engine on the client only, then feeds it state. */
export default function World3D({ focus, look, reduced, panel, onSelect }: Props) {
  const { t } = useApp();
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const labels = useRef<Partial<Record<IslandId, HTMLButtonElement | null>>>({});
  const bubble = useRef<HTMLDivElement>(null);
  const select = useRef(onSelect);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [line, setLine] = useState(0);
  const [quiet, setQuiet] = useState(false);
  const say = useRef(() => {});

  useEffect(() => {
    select.current = onSelect;
  }, [onSelect]);
  useEffect(() => {
    say.current = () => setLine((n) => n + 1);
  }, []);

  // start once; the engine survives every state change below
  useEffect(() => {
    const el = canvas.current;
    const box = host.current;
    if (!el || !box) return;
    let dead = false;
    let ro: ResizeObserver | undefined;
    let io: IntersectionObserver | undefined;
    const onVis = () => engine.current?.setRunning(!document.hidden);
    import("./engine")
      .then(({ World3D: W }) => {
        if (dead) return;
        const w = new W(el, {
          reduced,
          labels: () => labels.current,
          bubble: () => bubble.current,
          onSelect: (id) => select.current(id),
          onAvatar: () => say.current(),
          onReady: () => setState("ready"),
        });
        engine.current = w;
        ro = new ResizeObserver(([e]) => w.resize(e.contentRect.width, e.contentRect.height));
        ro.observe(box);
        io = new IntersectionObserver(([e]) => w.setRunning(e.isIntersecting && !document.hidden));
        io.observe(box);
        document.addEventListener("visibilitychange", onVis);
      })
      .catch(() => setState("failed"));
    return () => {
      dead = true;
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      engine.current?.dispose();
      engine.current = null;
    };
    // reduced is read once at start; changing it mid-visit only affects new visits
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engine.current?.setFocus(focus);
  }, [focus, state]);
  useEffect(() => {
    engine.current?.setLook(look);
  }, [look, state]);
  useEffect(() => {
    engine.current?.setPanel(panel.side, panel.width);
  }, [panel.side, panel.width, state]);

  const lines = t.world.guide.lines[focus === "home" ? "about" : focus];
  const text = lines[line % lines.length];

  return (
    <div className="w3" ref={host} data-state={state} data-look={look}>
      <canvas ref={canvas} className="w3-canvas" aria-label={t.world.map} role="img" />

      {state === "ready" &&
        ORDER.map((id) => (
          <button
            key={id}
            ref={(b) => {
              labels.current[id] = b;
            }}
            className="w3-label"
            aria-pressed={focus === id}
            onClick={() => onSelect(id)}
          >
            <span>
              <i aria-hidden />
              {t.nav[id]}
            </span>
          </button>
        ))}

      {state === "ready" && !quiet && (
        <div className="w3-bubble" ref={bubble} role="status">
          <div>
            <p key={`${focus}-${line}`}>{text}</p>
            <button onClick={() => setQuiet(true)} aria-label={t.world.close}>
              <X size={12} aria-hidden />
            </button>
          </div>
        </div>
      )}

      {state === "loading" && (
        <div className="w3-loading" aria-live="polite">
          <span />
          {t.world.loading}
        </div>
      )}
      {state === "failed" && <p className="w3-loading">{t.world.noWebgl}</p>}
    </div>
  );
}
