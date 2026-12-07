"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import "./experience-switch.css";

// Moves between the two experiences. Language and theme live in localStorage,
// so they carry over on the same origin; across separate links the visitor's
// own browser still remembers them per site.
//
// Local dev: both routes live in one app ("/" and "/world"). In production each
// experience has its own deployment, so the links come from env vars.
const PRO_URL = process.env.NEXT_PUBLIC_PRO_URL ?? "/";
const WORLD_URL = process.env.NEXT_PUBLIC_WORLD_URL ?? "/world";
const DEPLOYED_AS = process.env.NEXT_PUBLIC_EXPERIENCE;

const ITEMS = [
  { id: "professional", href: PRO_URL, label: "Professional" },
  { id: "world", href: WORLD_URL, label: "Living World" },
] as const;

export default function ExperienceSwitch({ variant = "floating" }: { variant?: "floating" | "inline" }) {
  const pathname = usePathname();
  const current = DEPLOYED_AS ?? (pathname === "/world" ? "world" : "professional");

  return (
    <nav className={`xp-switch xp-switch--${variant}`} aria-label="Portfolio experience">
      {ITEMS.map((item) => {
        const props = {
          href: item.href,
          className: "xp-switch__item",
          "aria-current": current === item.id ? ("page" as const) : undefined,
        };
        // Absolute URL = a different deployment: plain link, full page load.
        return item.href.startsWith("http") ? (
          <a key={item.id} {...props}>
            {item.label}
          </a>
        ) : (
          <Link key={item.id} {...props}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
