"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import css from "./pages.module.css";

export type Office = { title: string; mapUrl: string; details: { label: string; value: string; href?: string }[] };

/** Both offices with their details, sharing one map that switches between them. */
export function Offices({ offices }: { offices: Office[] }) {
  const [on, setOn] = useState(0);
  return (
    <div className={css.offices}>
      <div className={css.officeList}>
        {offices.map((o, i) => (
          <article key={o.title} className={cn(css.office, i === on && css.officeOn)}>
            <h3>{o.title}</h3>
            <dl>
              {o.details.map((d) => (
                <div key={d.label}>
                  <dt>{d.label}</dt>
                  <dd>{d.href ? <a href={d.href}>{d.value}</a> : d.value}</dd>
                </div>
              ))}
            </dl>
            <button type="button" aria-pressed={i === on} onClick={() => setOn(i)} className={css.mapButton}>
              {i === on ? "Shown on the map" : "Show on the map"}
            </button>
          </article>
        ))}
      </div>
      <iframe key={on} title={`Map of ${offices[on].title}`} src={offices[on].mapUrl} className={cn(css.map, css.officeMap)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    </div>
  );
}
