"use client";

import { useState } from "react";
import { Award, BookOpen, Code2, Presentation, Trophy, type LucideIcon } from "lucide-react";
import { useApp } from "@/i18n/provider";
import { education } from "@/data/portfolio";
import { chapters, type Kind } from "@/data/school";

const ICON: Record<Kind, LucideIcon> = {
  projects: Code2,
  books: BookOpen,
  teaching: Presentation,
  competitions: Trophy,
  certificates: Award,
};
const ORDER: readonly Kind[] = ["projects", "books", "teaching", "competitions", "certificates"];

// totals over the whole school story, for the report header
const TOTAL = Object.fromEntries(
  ORDER.map((k) => [k, chapters.reduce((n, c) => n + (c.items[k]?.length ?? 0), 0)]),
) as Record<Kind, number>;

/** School story as a student report: a summary card, a semester path, then that semester's works. */
export function SchoolStory() {
  const { t } = useApp();
  const s = t.world.school;
  const [i, setI] = useState(chapters.length - 1);
  const chapter = chapters[i];
  const school = education[0];

  return (
    <div className="w-school">
      <section className="w-report">
        <header className="w-report__head">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/education/idn.webp" alt="" width={44} height={44} decoding="async" />
          <div>
            <p className="w-kicker">{s.report}</p>
            <strong>{school.school}</strong>
            <small>
              {t.edu.program} · {school.period}
            </small>
          </div>
        </header>
        <p className="w-report__label">{s.total}</p>
        <ul className="w-report__stats">
          {ORDER.map((k) => {
            const Icon = ICON[k];
            return (
              <li key={k} data-kind={k}>
                <Icon size={15} aria-hidden />
                <b>{TOTAL[k]}</b>
                <span>{s.kinds[k]}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <ol className="w-path" style={{ "--at": i / (chapters.length - 1) } as React.CSSProperties}>
        {chapters.map((c, n) => (
          <li key={c.semester}>
            <button aria-pressed={n === i} data-past={n <= i} onClick={() => setI(n)}>
              <span>{c.semester}</span>
              <small>
                {s.grade} {c.grade}
              </small>
            </button>
          </li>
        ))}
      </ol>

      <div className="w-chapter" key={chapter.semester}>
        <p className="w-chapter__when">
          {s.semester} {chapter.semester} · {s.grade} {chapter.grade} · {chapter.year}
        </p>

        {ORDER.map((k, n) => {
          const list = chapter.items[k];
          if (!list) return null;
          const Icon = ICON[k];
          return (
            <section key={k} className="w-shelf" data-kind={k} style={{ "--i": n } as React.CSSProperties}>
              <h3>
                <span className="w-shelf__ico" aria-hidden>
                  <Icon size={14} />
                </span>
                {s.kinds[k]}
                <em>{list.length}</em>
              </h3>
              <ul>
                {list.map((item, m) => (
                  <li key={item} dir="auto" style={{ "--m": m } as React.CSSProperties}>
                    {k === "projects" && <span className="w-shelf__no">{String(m + 1).padStart(2, "0")}</span>}
                    {k === "certificates" && <Award size={14} aria-hidden />}
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
