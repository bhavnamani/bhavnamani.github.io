/**
 * Aceternity UI — Timeline (https://ui.aceternity.com/components/timeline)
 * Adapted: demo header removed, list semantics, height tracked on resize,
 * beach palette. The scroll-linked progress line is driven by Motion.
 */
import { useScroll, useTransform, motion } from "motion/react";
import React, { useEffect, useRef, useState } from "react";

export interface TimelineEntry {
  title: string;
  content: React.ReactNode;
}

export const Timeline = ({ data }: { data: TimelineEntry[] }) => {
  const ref = useRef<HTMLOListElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.getBoundingClientRect().height));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 10%", "end 50%"],
  });

  const heightTransform = useTransform(scrollYProgress, [0, 1], [0, height]);
  const opacityTransform = useTransform(scrollYProgress, [0, 0.1], [0, 1]);

  return (
    <div className="w-full" ref={containerRef}>
      <div className="relative mx-auto max-w-6xl pb-10">
        <ol ref={ref} className="relative">
          {data.map((item, index) => (
            <li key={index} className="flex justify-start pt-10 md:gap-10 md:pt-28">
              <div className="sticky top-32 z-30 flex max-w-xs flex-col items-center self-start md:w-full md:flex-row lg:max-w-sm">
                <div className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full bg-sand shadow-sm" aria-hidden="true">
                  <div className="h-4 w-4 rounded-full border-2 border-ocean bg-white" />
                </div>
                <h3 className="hidden font-heading text-3xl text-ocean-deep/75 md:block md:pl-20 lg:text-4xl">
                  {item.title}
                </h3>
              </div>
              <div className="relative w-full pr-4 pl-20 md:pl-4">
                <h3 className="mb-3 block font-heading text-2xl text-ocean-deep/80 md:hidden">{item.title}</h3>
                {item.content}
              </div>
            </li>
          ))}
        </ol>
        <div
          aria-hidden="true"
          style={{ height: height + "px" }}
          className="absolute top-0 left-8 w-[2px] overflow-hidden bg-[linear-gradient(to_bottom,var(--tw-gradient-stops))] from-transparent from-[0%] via-ocean/20 to-transparent to-[99%] [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)]"
        >
          <motion.div
            style={{ height: heightTransform, opacity: opacityTransform }}
            className="absolute inset-x-0 top-0 w-[2px] rounded-full bg-gradient-to-t from-coral from-[0%] via-lagoon via-[10%] to-transparent"
          />
        </div>
      </div>
    </div>
  );
};
