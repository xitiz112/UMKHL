import { Check, Crosshair } from "lucide-react";
import type { Milestone } from "@prisma/client";
import { cn } from "@/lib/utils";

const code = (i: number) => `M-${String(i + 1).padStart(2, "0")}`;

const BADGE = {
  COMPLETED: { label: "Done", cls: "bg-white text-brand ring-1 ring-brand/15" },
  IN_PROGRESS: { label: "Active", cls: "bg-sky text-navy-950" },
  UPCOMING: { label: "Pending", cls: "bg-white text-muted ring-1 ring-line" },
} as const;

function MilestoneCard({ m, i }: { m: Milestone; i: number }) {
  const active = m.status === "IN_PROGRESS";
  const pending = m.status === "UPCOMING";
  return (
    <article
      className={cn(
        "rounded-lg border p-3.5 text-left",
        active && "border-sky bg-sky/10 shadow-[0_0_0_3px_rgb(56_189_248/0.15),var(--shadow-soft)]",
        pending && "border-dashed border-line bg-surface",
        !active && !pending && "border-brand/10 bg-brand-50",
      )}
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[0.62rem] font-semibold uppercase tracking-wider">
        <span className={pending ? "text-muted" : "text-brand"}>{code(i)}</span>
        <span className={cn("rounded px-1.5 py-0.5", BADGE[m.status].cls)}>{BADGE[m.status].label}</span>
      </div>
      <h3 className={cn("mt-2 font-display text-[0.92rem] font-semibold leading-snug", pending ? "text-navy-900/70" : "text-navy-900")}>{m.title}</h3>
      {m.description && <p className="mt-1 text-[0.72rem] leading-relaxed text-ink">{m.description}</p>}
      {(m.dateLabel || m.metric) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 border-t border-line pt-2 font-mono text-[0.62rem]">
          <span className="whitespace-nowrap text-muted">{m.dateLabel}</span>
          <span className={cn("whitespace-nowrap font-semibold", pending ? "text-muted" : "text-navy-900")}>{m.metric}</span>
        </div>
      )}
    </article>
  );
}

function Node({ status }: { status: Milestone["status"] }) {
  if (status === "COMPLETED")
    return (
      <span className="relative z-10 grid size-7 place-items-center rounded-md bg-navy-900 text-white ring-4 ring-white">
        <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
      </span>
    );
  if (status === "IN_PROGRESS")
    return (
      <span className="relative z-10 grid size-8 place-items-center rounded-full bg-sky text-navy-950 ring-4 ring-sky/25">
        <Crosshair className="size-4" strokeWidth={2.5} aria-hidden="true" />
      </span>
    );
  return <span className="relative z-10 size-6 rounded-md border-2 border-line bg-white ring-4 ring-white" />;
}

function GateLabel({ m }: { m: Milestone }) {
  if (!m.gate && !m.gateDetail) return null;
  return (
    <p className="mt-2 font-mono text-[0.58rem] uppercase leading-tight tracking-wider">
      <span className={cn("block font-semibold", m.status === "UPCOMING" ? "text-muted" : "text-navy-900")}>{m.gate}</span>
      <span className="block text-muted">{m.gateDetail}</span>
    </p>
  );
}

export function Roadmap({ milestones }: { milestones: Milestone[] }) {
  const n = milestones.length;
  const activeIdx = milestones.findIndex((m) => m.status === "IN_PROGRESS");
  const lastDone = milestones.reduce((acc, m, i) => (m.status === "COMPLETED" ? i : acc), -1);
  const progressTo = activeIdx >= 0 ? activeIdx : lastDone;
  const pct = progressTo >= 0 ? ((progressTo + 0.5) / n) * 100 : 0;

  return (
    <>
      {/* Desktop: horizontal critical path with alternating cards */}
      <div className="hidden lg:block">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {milestones.map((m, i) => (
            <div key={m.id} className="flex flex-col justify-end">
              {i % 2 === 0 && (
                <>
                  <MilestoneCard m={m} i={i} />
                  <span className="mx-auto h-8 w-px bg-line" aria-hidden="true" />
                </>
              )}
            </div>
          ))}
        </div>

        <div className="relative grid gap-4" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          <span className="absolute left-0 right-0 top-[15px] h-0.5 bg-[repeating-linear-gradient(90deg,var(--color-line)_0_6px,transparent_6px_10px)]" aria-hidden="true" />
          <span className="absolute left-0 top-[15px] h-0.5 bg-navy-900" style={{ width: `${pct}%` }} aria-hidden="true" />
          {milestones.map((m) => (
            <div key={m.id} className="flex flex-col items-center text-center">
              <div className="grid h-8 place-items-center">
                <Node status={m.status} />
              </div>
              <GateLabel m={m} />
            </div>
          ))}
        </div>

        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {milestones.map((m, i) => (
            <div key={m.id} className="flex flex-col">
              {i % 2 === 1 && (
                <>
                  <span className="mx-auto h-6 w-px bg-line" aria-hidden="true" />
                  <MilestoneCard m={m} i={i} />
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Mobile & tablet: vertical timeline */}
      <ol className="relative space-y-5 lg:hidden">
        <span className="absolute bottom-4 left-[15px] top-4 w-0.5 bg-line" aria-hidden="true" />
        {milestones.map((m, i) => (
          <li key={m.id} className="relative flex gap-4">
            <div className="grid w-8 shrink-0 justify-items-center pt-3">
              <Node status={m.status} />
            </div>
            <div className="flex-1">
              <MilestoneCard m={m} i={i} />
              <GateLabel m={m} />
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
