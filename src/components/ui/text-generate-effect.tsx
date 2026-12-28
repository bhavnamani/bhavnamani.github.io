/**
 * Aceternity UI — Text Generate Effect (https://ui.aceternity.com/components/text-generate-effect)
 * Adapted: the full sentence is exposed to screen readers once, plain text under
 * reduced motion, optional start delay, inherits colour.
 */
import { useEffect } from "react";
import { motion, stagger, useAnimate } from "motion/react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/motion";

export const TextGenerateEffect = ({
  words,
  className,
  filter = true,
  duration = 0.5,
  delay = 0,
}: {
  words: string;
  className?: string;
  filter?: boolean;
  duration?: number;
  delay?: number;
}) => {
  const [scope, animate] = useAnimate();
  const reduced = useReducedMotion();
  const wordsArray = words.split(" ");

  useEffect(() => {
    if (reduced || !scope.current) return;
    const controls = animate(
      "span",
      { opacity: 1, filter: filter ? "blur(0px)" : "none" },
      { duration, delay: stagger(0.06, { startDelay: delay }) },
    );
    return () => controls.stop();
  }, [animate, scope, reduced, filter, duration, delay, words]);

  if (reduced) return <p className={className}>{words}</p>;

  return (
    <p className={className}>
      <span className="sr-only">{words}</span>
      <motion.span ref={scope} aria-hidden="true">
        {wordsArray.map((word, idx) => (
          <motion.span
            key={word + idx}
            className={cn("opacity-0")}
            style={{ filter: filter ? "blur(8px)" : "none" }}
          >
            {word}{" "}
          </motion.span>
        ))}
      </motion.span>
    </p>
  );
};
