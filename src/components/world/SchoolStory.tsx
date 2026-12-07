"use client";

import { useState } from "react";
import { Award, BookOpen, Code2, Presentation, Trophy, type LucideIcon } from "lucide-react";
import { useApp } from "@/i18n/provider";
import { chapters, type Kind } from "@/data/school";

const ICON: Record<Kind, LucideIcon> = {
  projects: Code2,
  books: BookOpen,
  teaching: Presentation,
  competitions: Trophy,
  certificates: Award,
};
const ORDER: readonly Kind[] = ["projects", "books", "teaching", "competitions", "certificates"];

// Four semesters as a path you walk: pick a stop, its works unfold below.
export function SchoolStory() {
  const { t } = useApp();
  const s = t.world.school;
  const [i, setI] = useState(chapters.length - 1);
  const chapter = chapters[i];

  return (
    <div className="w-school">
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
          SMK IDN · {s.semester} {chapter.semester} · {chapter.year}
        </p>
        <ul className="w-tally">
          {ORDER.filter((k) => chapter.items[k]).map((k) => (
            <li key={k}>
              <b>{chapter.items[k]!.length}</b> {s.kinds[k]}
            </li>
          ))}
        </ul>
        {ORDER.map((k, n) => {
          const list = chapter.items[k];
          if (!list) return null;
          const Icon = ICON[k];
          return (
            <section key={k} className="w-shelf" data-kind={k} style={{ "--i": n } as React.CSSProperties}>
              <h3>
                <Icon size={15} aria-hidden /> {s.kinds[k]}
              </h3>
              <ul>
                {list.map((item) => (
                  <li key={item} dir="auto">
                    {item}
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
