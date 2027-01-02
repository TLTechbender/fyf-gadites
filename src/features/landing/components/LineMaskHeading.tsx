"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  toSegments,
  type RichText,
  type StyledRange,
} from "@/shared/content/siteContentSchema";
import { useRevealInView } from "../hooks/useRevealInView";
import { EASE, lineMask } from "../lib/motionVariants";
import { HighlightBar } from "./Reveal";

/** Editorial line-by-line mask reveal, preserving inline colour + highlight. */
export function LineMaskHeading({
  value,
  className,
  stagger = 0.09,
  highlightDelay = 0.45,
}: {
  value: RichText;
  className?: string;
  stagger?: number;
  highlightDelay?: number;
}) {
  const reduced = useReducedMotion();
  const { ref, inView } = useRevealInView<HTMLSpanElement>(0.2);
  const lines = value.text.split("\n");

  let offset = 0;
  const perLine = lines.map((line) => {
    const start = offset;
    const end = offset + line.length;
    offset = end + 1;
    const ranges: StyledRange[] = value.ranges
      .filter(
        (r) =>
          Math.min(r.start, r.end) < end && Math.max(r.start, r.end) > start,
      )
      .map((r) => ({
        start: Math.max(
          0,
          Math.min(line.length, Math.min(r.start, r.end) - start),
        ),
        end: Math.max(
          0,
          Math.min(line.length, Math.max(r.start, r.end) - start),
        ),
        color: r.color,
        decorate: r.decorate,
      }));
    return toSegments({ text: line, ranges });
  });

  return (
    <span ref={ref} className={className}>
      {perLine.map((segments, i) => (
        <span className="block overflow-hidden py-[0.04em]" key={i}>
          <motion.span
            className="block"
            variants={lineMask}
            initial={reduced ? false : "hidden"}
            animate={reduced ? undefined : inView ? "visible" : "hidden"}
            transition={{ duration: 0.65, delay: i * stagger, ease: EASE }}
          >
            {segments.map((seg, j) => {
              const inner = (
                <span
                  key={j}
                  style={seg.color ? { color: seg.color } : undefined}
                >
                  {seg.text || "\u00A0"}
                </span>
              );
              return seg.decorate ? (
                <HighlightBar key={j} delay={highlightDelay}>
                  {inner}
                </HighlightBar>
              ) : (
                inner
              );
            })}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
