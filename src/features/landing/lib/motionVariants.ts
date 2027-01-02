"use client";

import type { PointerEvent } from "react";
import { useMotionValue, useReducedMotion, useSpring } from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1] as const;
export const SPRING = {
  type: "spring" as const,
  stiffness: 260,
  damping: 24,
  mass: 0.9,
};

export const softRise = (y = 22) => ({
  hidden: { opacity: 0, y },
  visible: { opacity: 1, y: 0 },
});

export const lineMask = {
  hidden: { y: "110%" },
  visible: { y: "0%" },
};

export const cardDeck = (rotate = 0) => ({
  hidden: { opacity: 0, y: 40, rotate, scale: 0.96 },
  visible: { opacity: 1, y: 0, rotate: 0, scale: 1 },
});

export const springPop = {
  hidden: { opacity: 0, scale: 0.6, rotate: -24 },
  visible: { opacity: 1, scale: 1, rotate: 0 },
};

/** Hero copy: slides in from the left. */
export const slideFromLeft = {
  hidden: { opacity: 0, x: -44 },
  visible: { opacity: 1, x: 0 },
};

/** Hero art: slides in from the right. */
export const slideFromRight = {
  hidden: { opacity: 0, x: 52 },
  visible: { opacity: 1, x: 0 },
};

/** Hero sticker accent — keeps your zIndex 50 → 60 tweak. */
export const stickerPop = {
  hidden: { opacity: 0, x: 28, y: 10, zIndex: 50 },
  visible: { opacity: 1, x: 0, y: 0, zIndex: 60 },
};

/** Gallery poster fan entrance. */
export const posterFan = (rotate = 0) => ({
  hidden: { opacity: 0, y: 48, rotate, scale: 0.94 },
  visible: { opacity: 1, y: 0, rotate: 0, scale: 1 },
});

/** Yellow highlighter bar draw-in. */
export const highlightDraw = {
  hidden: { scaleX: 0 },
  visible: { scaleX: 1 },
};

/** Registration form card perspective entrance. */
export const formCardEnter = {
  hidden: { opacity: 0, y: 36, scale: 0.97, rotateX: 4 },
  visible: { opacity: 1, y: 0, scale: 1, rotateX: 0 },
};

export const symbolPop = {
  hidden: { opacity: 0, scale: 0.5, rotate: -90 },
  visible: { opacity: 1, scale: 1, rotate: 0 },
};

export const tagPop = {
  hidden: { opacity: 0, scale: 0.7, y: -8 },
  visible: { opacity: 1, scale: 1, y: 0 },
};

export const fieldEnter = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0 },
};

export const errorSlide = {
  hidden: { opacity: 0, y: -6 },
  visible: { opacity: 1, y: 0 },
};

/** Gentle continuous scale pulse for the hero sparkle. */
export const sparklePulse = {
  scale: [1, 1.35, 1],
};

export const sparklePulseTransition = {
  duration: 3.2,
  repeat: Infinity,
  ease: "easeInOut" as const,
};

export const successEnter = {
  hidden: { opacity: 0, scale: 0.94, y: 16 },
  visible: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, y: -14, scale: 0.98 },
};

export const successIconPop = {
  hidden: { scale: 0.6, rotate: -20 },
  visible: { scale: 1, rotate: 0 },
};

export const iconPop = {
  hidden: { rotate: -30, scale: 0.6, opacity: 0 },
  visible: { rotate: 0, scale: 1, opacity: 1 },
};

export const numberPop = {
  hidden: { scale: 0.6, opacity: 0 },
  visible: { scale: 1, opacity: 1 },
};

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export const doodleEnter = {
  hidden: { opacity: 0, y: 14, rotate: -4 },
  visible: { opacity: 1, y: 0, rotate: 0 },
};

export const emphasisPop = {
  hidden: { opacity: 0, scale: 0.85, rotate: -4 },
  visible: { opacity: 1, scale: 1, rotate: 0 },
};

/** Desktop-only spring-damped 3D tilt that resets on pointer leave. */
export function usePointerTilt(maxDeg = 6) {
  const reduced = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 220, damping: 22 });
  const rotateY = useSpring(ry, { stiffness: 220, damping: 22 });

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    ry.set(px * maxDeg * 2);
    rx.set(-py * maxDeg * 2);
  };

  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return {
    rotateX,
    rotateY,
    onPointerMove: onMove,
    onPointerLeave: onLeave,
    style: { transformPerspective: 1000 },
  };
}
