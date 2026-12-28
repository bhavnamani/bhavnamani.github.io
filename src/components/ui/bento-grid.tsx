/**
 * Aceternity UI — Bento Grid (https://ui.aceternity.com/components/bento-grid)
 * Adapted: list semantics, auto row heights so text never clips, beach palette.
 */
import { cn } from "@/lib/utils";

export const BentoGrid = ({ className, children }: { className?: string; children?: React.ReactNode }) => (
  <ul className={cn("mx-auto grid max-w-6xl grid-cols-1 gap-4 md:auto-rows-[minmax(15rem,auto)] md:grid-cols-3", className)}>
    {children}
  </ul>
);

export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  icon,
}: {
  className?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  header?: React.ReactNode;
  icon?: React.ReactNode;
}) => (
  <li
    data-reveal
    className={cn(
      "group/bento row-span-1 flex flex-col justify-between gap-4 rounded-3xl bg-white p-6 shadow-[0_1px_0_rgba(13,43,58,0.06),0_18px_40px_-28px_rgba(11,79,108,0.55)] ring-1 ring-ocean/10 transition duration-200 hover:shadow-[0_1px_0_rgba(13,43,58,0.06),0_26px_50px_-24px_rgba(11,79,108,0.6)]",
      className,
    )}
  >
    {header}
    <div className="transition duration-200 group-hover/bento:translate-x-1">
      {icon}
      <h3 className="mt-3 mb-1.5 font-heading text-xl text-ocean-ink">{title}</h3>
      <div className="text-[0.95rem] leading-relaxed text-ink-soft">{description}</div>
    </div>
  </li>
);
