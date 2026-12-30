"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { sparklePulse, sparklePulseTransition } from "../lib/motionVariants";

/** Hero art accent: keeps its 12° tilt while gently pulsing in scale. */
export function HeroSparkle() {
  const reduced = useReducedMotion();
  return (
    <motion.span
      className="absolute -top-7.25 -right-6 z-2 h-18.75 w-18.75 text-[5.625rem] leading-none text-teal max-laptop:-right-3 max-tablet:-top-3 max-tablet:text-[4.25rem] max-phone:-top-5.5 max-phone:-right-2.5 max-phone:h-15 max-phone:w-15"
      aria-hidden="true"
      animate={reduced ? undefined : sparklePulse}
      transition={reduced ? undefined : sparklePulseTransition}
    >
      <Sparkles className="block h-full w-full transform-[rotate(12deg)]" />
    </motion.span>
  );
}
