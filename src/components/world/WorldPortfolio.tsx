"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { Moon, Sun } from "lucide-react";
import { LANGS } from "@/i18n/dict";
import { useApp } from "@/i18n/provider";
import { profile } from "@/data/portfolio";
import { hotspots, type DistrictId } from "@/data/world";
import { AboutPanel, ContactPanel, HomePanel, JourneyPanel, SkillsPanel, WorkPanel } from "./Panels";
import ExperienceSwitch from "@/components/ExperienceSwitch";
import { EnvPanel, sceneFor, timeFromClock, type Sky, type TimeMode } from "./Life";
import { MusicPanel } from "./MusicPanel";
import "./world.css";

// three.js only runs in the browser; the engine itself is split out again inside World3D.
const World3D = dynamic(() => import("@/components/world3d/World3D"), { ssr: false });

const DESKTOP = "(min-width: 1024px)";
const subscribeDesktop = (cb: () => void) => {
  const m = window.matchMedia(DESKTOP);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const m = window.matchMedia(REDUCED);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

export default function WorldPortfolio() {
  const { t, lang, setLang, theme, toggleTheme } = useApp();
  const [active, setActive] = useState<DistrictId>("home");
  const [timePick, setTimePick] = useState<TimeMode | "auto">("auto");
  const [clockTime, setClockTime] = useState<TimeMode>("day");
  const [sky, setSky] = useState<Sky>("clear");
  const [panelW, setPanelW] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP).matches,
    () => false,
  );
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => true,
  );

  // Auto mode follows the visitor's local clock; checked again every few minutes.
  useEffect(() => {
    const tick = () => setClockTime(timeFromClock());
    tick();
    const id = window.setInterval(tick, 5 * 60 * 1000);
    return () => window.clearInterval(id);
  }, []);
  const time: TimeMode = timePick === "auto" ? clockTime : timePick;
  const scene = sceneFor(time, sky);

  // The 3D camera keeps the open island in the space beside the info panel.
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPanelW(el.offsetWidth + 28));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const go = useCallback((id: DistrictId) => {
    setActive(id);
    if (window.matchMedia(DESKTOP).matches) {
      panelRef.current?.scrollTo({ top: 0 });
    } else {
      document.getElementById(`w-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      const el = e.target instanceof Element ? e.target : null;
      if (el && el.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "Escape") {
        setActive("home");
        return;
      }
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      if (el && el.closest("[role=tab], [role=tablist]")) return;
      const ids: DistrictId[] = ["home", ...hotspots.map((h) => h.id)];
      setActive((cur) => {
        const i = ids.indexOf(cur);
        const step = (e.key === "ArrowRight") !== (lang === "ar") ? 1 : -1;
        return ids[(i + step + ids.length) % ids.length];
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lang]);

  // Every way of switching (click, keys, Escape) opens the new panel at its top.
  useEffect(() => {
    if (window.matchMedia(DESKTOP).matches) panelRef.current?.scrollTo({ top: 0 });
  }, [active]);

  const panel = {
    side: isDesktop && active !== "home" ? (lang === "ar" ? ("right" as const) : ("left" as const)) : null,
    width: panelW,
  };

  const navIds = ["about", "skills", "work", "journey", "contact"] as const;

  return (
    <div className="world" data-intro="done" data-focus={active !== "home"}>
      <header className="w-header">
        <button className="w-brand" onClick={() => go("home")} aria-label={t.world.overview}>
          {profile.handle}
        </button>

        <nav className="w-nav" aria-label={t.world.map}>
          {navIds.map((id) => (
            <button key={id} className="w-navbtn" aria-current={active === id} onClick={() => go(id)}>
              {t.nav[id]}
            </button>
          ))}
          <a className="w-navbtn" href={profile.cv} target="_blank" rel="noopener noreferrer">
            {t.nav.resume}
          </a>
        </nav>

        <div className="w-tools">
          <ExperienceSwitch variant="inline" />
          <div className="w-switch" role="group" aria-label={t.world.a11y.language}>
            {LANGS.map((l) => (
              <button key={l.code} aria-pressed={l.code === lang} aria-label={l.name} onClick={() => setLang(l.code)}>
                {l.label}
              </button>
            ))}
          </div>
          <button className="w-theme" onClick={toggleTheme} aria-label={t.world.a11y.theme}>
            {theme === "dark" ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
          </button>
        </div>
      </header>

      <main className="w-main">
        <div className="w-canvas">
          <World3D focus={active} look={scene} reduced={reduced} panel={panel} onSelect={go} />
          <MusicPanel />
          <EnvPanel time={time} autoOn={timePick === "auto"} sky={sky} setTime={setTimePick} setSky={setSky} />
          {active === "home" && <p className="w-hint">{t.world.explore}</p>}
        </div>

        <div className="w-sections" ref={panelRef} data-view={active === "home" ? "home" : "focus"}>
          {active !== "home" && (
            <button className="w-close" onClick={() => go("home")} aria-label={t.world.close}>
              ×
            </button>
          )}
          <section className="w-section" id="w-home" data-active={active === "home"}>
            <HomePanel go={go} />
          </section>
          <section className="w-section" id="w-about" data-active={active === "about"}>
            <AboutPanel />
          </section>
          <section className="w-section" id="w-skills" data-active={active === "skills"}>
            <SkillsPanel />
          </section>
          <section className="w-section" id="w-work" data-active={active === "work"}>
            <WorkPanel />
          </section>
          <section className="w-section" id="w-journey" data-active={active === "journey"}>
            <JourneyPanel />
          </section>
          <section className="w-section" id="w-contact" data-active={active === "contact"}>
            <ContactPanel />
          </section>
        </div>
      </main>
    </div>
  );
}
