"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/i18n/provider";

const FMT = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" });

/** Small live status in the corner: where I am, my local time, and that I am open to work. */
export function Hud() {
  const { t } = useApp();
  // the clock starts after mount so the server render and the browser agree
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setNow(FMT.format(new Date()));
    tick();
    const id = window.setInterval(tick, 20000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <p className="w-hud-live">
      <span className="w-hud-live__dot" aria-hidden />
      <span className="w-hud-live__open">{t.world.hud.open}</span>
      <span className="w-hud-live__sep" aria-hidden>·</span>
      <span>
        {t.world.hud.place}
        {now && <> · <time>{now}</time> WIB</>}
      </span>
    </p>
  );
}
