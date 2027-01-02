"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { toSegments, type RichText } from "@/shared/content/siteContentSchema";
import { EASE, highlightDraw, softRise } from "../lib/motionVariants";
import { useRevealInView } from "../hooks/useRevealInView";

/**
 * Reversible scroll entrance: animates in on view, reverses when it leaves.
 * Children stay server-rendered — this is a thin client animation wrapper.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 22,
  hoverLift = false,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  hoverLift?: boolean;
  as?: "div" | "article";
}) {
  const reduced = useReducedMotion();
  const { ref, inView } = useRevealInView<HTMLDivElement>(0.15);
  const Comp = as === "article" ? motion.article : motion.div;
  return (
    <Comp
      ref={ref}
      className={className}
      variants={softRise(y)}
      initial={reduced ? false : "hidden"}
      animate={reduced ? undefined : inView ? "visible" : "hidden"}
      whileHover={hoverLift && !reduced ? { y: -6 } : undefined}
      transition={{ duration: 0.55, delay, ease: EASE }}
    >
      {children}
    </Comp>
  );
}

/** Yellow highlighter bar that draws itself in with framer-motion. */
export function HighlightBar({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const { ref, inView } = useRevealInView<HTMLSpanElement>(0.4);
  return (
    <span className="relative isolate inline-block">
      <motion.span
        ref={ref}
        className="absolute -z-1 right-[-0.06em] bottom-[0.04em] left-[-0.06em] h-[0.22em] bg-yellow"
        aria-hidden="true"
        style={{ rotate: -2, transformOrigin: "left center" }}
        variants={highlightDraw}
        initial={reduced ? false : "hidden"}
        animate={reduced ? undefined : inView ? "visible" : "hidden"}
        transition={{ duration: 0.6, delay, ease: EASE }}
      />
      {children}
    </span>
  );
}

/** Renders RichText segments; decorated segments get the animated highlighter. */
export function MotionRichText({ value }: { value: RichText }) {
  return (
    <span>
      {toSegments(value).map((seg, i) => {
        const inner = (
          <span key={i} style={seg.color ? { color: seg.color } : undefined}>
            {seg.text}
          </span>
        );
        return seg.decorate ? (
          <HighlightBar key={i}>{inner}</HighlightBar>
        ) : (
          inner
        );
      })}
    </span>
  );
}
