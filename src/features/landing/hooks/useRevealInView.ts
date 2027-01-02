"use client";

import { useEffect, useState } from "react";

/**
 * Reversible in-view state for JS animations. Uses IntersectionObserver when
 * available, with an immediate rect check + scroll fallback so content is
 * never stranded invisible if IO doesn't fire (e.g. background tabs).
 * Callback ref ensures the effect runs once the element is actually attached.
 */
export function useRevealInView<T extends HTMLElement>(amount = 0.15) {
  const [el, setEl] = useState<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!el) return;

    const check = () => {
      const r = el.getBoundingClientRect();
      const visible =
        r.top < window.innerHeight * (1 - amount) &&
        r.bottom > window.innerHeight * amount;
      setInView(visible);
    };

    check();
    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        ([entry]) => setInView(entry.isIntersecting),
        {
          threshold: amount,
        },
      );
      io.observe(el);
    }
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      io?.disconnect();
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [el, amount]);

  return { ref: setEl, inView };
}
