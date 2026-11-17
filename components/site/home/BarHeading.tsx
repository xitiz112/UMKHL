import { cn } from "@/lib/utils";
import { Reveal } from "../Reveal";
import { Eyebrow } from "../primitives";

/** Home page section heading, styled like SectionHeading on the inner pages: eyebrow on its own row, title below. */
export function BarHeading({
  eyebrow,
  title,
  description,
  align = "left",
  action,
  id,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  action?: React.ReactNode;
  id?: string;
}) {
  const center = align === "center";
  return (
    <Reveal className={cn("mb-10 lg:mb-14", center ? "text-center" : "flex flex-col gap-6 md:flex-row md:items-end md:justify-between")}>
      <div className={cn("max-w-2xl", center && "mx-auto")}>
        {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
        <h2 id={id} className="text-3xl font-bold md:text-[2.5rem]">{title}</h2>
        {description && <p className="mt-4 text-base text-ink md:text-lg">{description}</p>}
      </div>
      {action}
    </Reveal>
  );
}

export function MonoLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em]", className)}>{children}</span>;
}
