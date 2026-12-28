/**
 * Aceternity UI — Floating Dock (https://ui.aceternity.com/components/floating-dock)
 * Adapted: Lucide icons, beach palette, accessible labels, keyboard-visible tooltips,
 * and a closable, labelled mobile menu.
 **/

import { cn } from "@/lib/utils";
import { PanelBottomOpen, X } from "lucide-react";
import {
  AnimatePresence,
  type MotionValue,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";

import { useRef, useState } from "react";

export type DockItem = { title: string; icon: React.ReactNode; href: string; current?: boolean };

export const FloatingDock = ({
  items,
  desktopClassName,
  mobileClassName,
}: {
  items: DockItem[];
  desktopClassName?: string;
  mobileClassName?: string;
}) => {
  return (
    <>
      <FloatingDockDesktop items={items} className={desktopClassName} />
      <FloatingDockMobile items={items} className={mobileClassName} />
    </>
  );
};

const FloatingDockMobile = ({
  items,
  className,
}: {
  items: DockItem[];
  className?: string;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <div className={cn("relative block md:hidden", className)}>
      <AnimatePresence>
        {open && (
          <motion.ul
            id="dock-menu"
            layoutId="nav"
            className="absolute right-0 bottom-full mb-3 flex flex-col items-end gap-2"
          >
            {items.map((item, idx) => (
              <motion.li
                key={item.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10, transition: { delay: idx * 0.03 } }}
                transition={{ delay: (items.length - 1 - idx) * 0.03 }}
              >
                <a
                  href={item.href}
                  aria-current={item.current ? "true" : undefined}
                  onClick={() => setOpen(false)}
                  className="flex h-11 items-center gap-2 rounded-full bg-white pr-4 pl-3 text-sm font-medium text-ocean-ink shadow-md ring-1 ring-ocean/15"
                >
                  <span className="h-5 w-5 text-ocean [&>svg]:h-full [&>svg]:w-full" aria-hidden="true">
                    {item.icon}
                  </span>
                  {item.title}
                </a>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="dock-menu"
        aria-label={open ? "Close navigation" : "Open navigation"}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-ocean-deep text-white shadow-lg"
      >
        {open ? <X className="h-5 w-5" /> : <PanelBottomOpen className="h-5 w-5" />}
      </button>
    </div>
  );
};

const FloatingDockDesktop = ({
  items,
  className,
}: {
  items: DockItem[];
  className?: string;
}) => {
  const mouseX = useMotionValue(Infinity);
  return (
    <motion.ul
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={cn(
        "mx-auto hidden h-16 items-end gap-3 rounded-2xl bg-white/85 px-4 pb-3 shadow-[0_10px_40px_-12px_rgba(11,79,108,0.45)] ring-1 ring-ocean/15 backdrop-blur-md md:flex",
        className,
      )}
    >
      {items.map((item) => (
        <IconContainer mouseX={mouseX} key={item.title} {...item} />
      ))}
    </motion.ul>
  );
};

function IconContainer({ mouseX, title, icon, href, current }: DockItem & { mouseX: MotionValue }) {
  const ref = useRef<HTMLDivElement>(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const spring = { mass: 0.1, stiffness: 150, damping: 12 };
  const width = useSpring(useTransform(distance, [-150, 0, 150], [44, 72, 44]), spring);
  const height = useSpring(useTransform(distance, [-150, 0, 150], [44, 72, 44]), spring);
  const widthIcon = useSpring(useTransform(distance, [-150, 0, 150], [20, 34, 20]), spring);
  const heightIcon = useSpring(useTransform(distance, [-150, 0, 150], [20, 34, 20]), spring);

  const [hovered, setHovered] = useState(false);

  return (
    <li>
      <a
        href={href}
        aria-label={title}
        aria-current={current ? "true" : undefined}
        className="block rounded-full"
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
      >
        <motion.div
          ref={ref}
          style={{ width, height }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className={cn(
            "relative flex aspect-square items-center justify-center rounded-full transition-colors",
            current ? "bg-ocean text-white" : "bg-sand-light text-ocean-deep",
          )}
        >
          <AnimatePresence>
            {hovered && (
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, y: 10, x: "-50%" }}
                animate={{ opacity: 1, y: 0, x: "-50%" }}
                exit={{ opacity: 0, y: 2, x: "-50%" }}
                className="absolute -top-8 left-1/2 w-fit rounded-md bg-ocean-ink px-2 py-0.5 text-xs whitespace-pre text-white"
              >
                {title}
              </motion.div>
            )}
          </AnimatePresence>
          <motion.div
            aria-hidden="true"
            style={{ width: widthIcon, height: heightIcon }}
            className="flex items-center justify-center [&>svg]:h-full [&>svg]:w-full"
          >
            {icon}
          </motion.div>
        </motion.div>
      </a>
    </li>
  );
}
