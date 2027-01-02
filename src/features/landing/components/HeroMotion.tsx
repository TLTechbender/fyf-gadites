"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  EASE,
  slideFromLeft,
  slideFromRight,
  stickerPop,
} from "../lib/motionVariants";
import { useRevealInView } from "../hooks/useRevealInView";

/**
 * Reversible hero entrance: slides in on view, reverses when the hero leaves
 * the viewport and replays on scroll back. Children stay server-rendered.
 */
export function HeroCopyMotion({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const { ref, inView } = useRevealInView<HTMLDivElement>(0.15);
  return (
    <motion.div
      ref={ref}
      variants={slideFromLeft}
      initial={reduced ? false : "hidden"}
      animate={reduced ? undefined : inView ? "visible" : "hidden"}
      transition={{ duration: 0.7, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export function HeroArtMotion({
  children,
  delay = 0.08,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const { ref, inView } = useRevealInView<HTMLDivElement>(0.15);
  return (
    <motion.div
      ref={ref}
      variants={slideFromRight}
      initial={reduced ? false : "hidden"}
      animate={reduced ? undefined : inView ? "visible" : "hidden"}
      transition={{ duration: 0.75, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Subtle secondary motion for the hero sticker, also reversible. */
export function HeroAccentMotion({
  children,
  delay = 0.22,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const { ref, inView } = useRevealInView<HTMLDivElement>(0);
  return (
    <motion.div
      ref={ref}
      variants={stickerPop}
      initial={reduced ? false : "hidden"}
      animate={reduced ? undefined : inView ? "visible" : "hidden"}
      transition={{ duration: 0.65, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
