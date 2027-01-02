"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { SiteContent } from "@/shared/content/siteContentSchema";
import { EASE } from "../lib/motionVariants";

export function MobileMenu({ nav }: { nav: SiteContent["nav"] }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      buttonRef.current?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="hidden border-0 bg-transparent p-0 text-navy max-tablet:relative max-tablet:z-52 max-tablet:grid max-tablet:h-10.5 max-tablet:w-10.5 max-tablet:place-items-center max-tablet:rounded-[0.625rem] max-tablet:border max-tablet:border-[rgba(16,28,73,0.1)] max-tablet:bg-transparent max-tablet:p-0 max-tablet:hover:border-[rgba(8,127,198,0.25)] max-tablet:hover:bg-admin-blue-soft max-tablet:aria-expanded:border-[rgba(8,127,198,0.25)] max-tablet:aria-expanded:bg-admin-blue-soft"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : nav.menuLabel}
        onClick={() => setOpen((v) => !v)}
      >
        <span
          className="max-tablet:relative max-tablet:block max-tablet:h-3.5 max-tablet:w-5"
          aria-hidden="true"
        >
          <motion.span
            className="max-tablet:absolute max-tablet:top-0 max-tablet:left-0 max-tablet:block max-tablet:h-0.5 max-tablet:w-5 max-tablet:rounded-xs max-tablet:bg-navy"
            animate={open ? { y: 6, rotate: 45 } : { y: 0, rotate: 0 }}
            transition={{ duration: reduced ? 0 : 0.28, ease: EASE }}
          />
          <motion.span
            className="max-tablet:absolute max-tablet:top-1.5 max-tablet:left-0 max-tablet:block max-tablet:h-0.5 max-tablet:w-5 max-tablet:rounded-xs max-tablet:bg-navy"
            animate={
              open ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }
            }
            transition={{ duration: reduced ? 0 : 0.2 }}
          />
          <motion.span
            className="max-tablet:absolute max-tablet:top-3 max-tablet:left-0 max-tablet:block max-tablet:h-0.5 max-tablet:w-5 max-tablet:rounded-xs max-tablet:bg-navy"
            animate={open ? { y: -6, rotate: -45 } : { y: 0, rotate: 0 }}
            transition={{ duration: reduced ? 0 : 0.28, ease: EASE }}
          />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 h-screen w-screen bg-[rgba(16,28,73,0.55)] backdrop-blur-xs"
            aria-hidden="true"
            onClick={() => setOpen(false)}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.28 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            className="fixed top-18.25 right-0 left-0 z-45 m-0 block rounded-b-[1.125rem] border-b border-[#dee6ec] bg-cream px-6 pt-0 pb-6.5 shadow-[0_1.5rem_3rem_rgba(16,28,73,0.22)]"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={reduced ? false : { opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -16 }}
            transition={{ duration: reduced ? 0 : 0.34, ease: EASE }}
          >
            <nav className="grid gap-1" aria-label="Mobile navigation">
              {nav.links.map((link, i) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  className="flex items-center border-b border-[rgba(16,28,73,0.07)] px-2 py-3.25 text-[1rem] font-bold text-navy no-underline hover:rounded-lg hover:bg-admin-blue-soft hover:text-blue focus-visible:rounded-lg focus-visible:bg-admin-blue-soft focus-visible:text-blue"
                  onClick={() => setOpen(false)}
                  initial={reduced ? false : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduced ? 0 : 0.32,
                    delay: reduced ? 0 : 0.06 + i * 0.045,
                    ease: EASE,
                  }}
                >
                  {link.label}
                </motion.a>
              ))}
              <motion.a
                className="mt-3.5 flex cursor-pointer items-center justify-center gap-4 rounded-[0.4375rem] border-0 border-b border-b-[rgba(16,28,73,0.07)] bg-navy px-4.5 py-3 text-[0.75rem] leading-normal font-bold tracking-[0.025rem] text-white no-underline [transition:transform_0.2s,box-shadow_0.2s,background_0.2s] hover:rounded-lg hover:bg-admin-blue-soft hover:text-blue hover:shadow-[0_0.4375rem_#101c491f] hover:transform-[translateY(-0.1875rem)] focus-visible:rounded-lg focus-visible:bg-admin-blue-soft focus-visible:text-blue active:shadow-none active:transform-[translateY(0.0625rem)] max-phone:gap-2.5 max-phone:px-3 max-phone:py-2.5 max-phone:text-[0.625rem]"
                href="#register"
                onClick={() => setOpen(false)}
                initial={reduced ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduced ? 0 : 0.32,
                  delay: reduced ? 0 : 0.06 + nav.links.length * 0.045,
                  ease: EASE,
                }}
              >
                {nav.ctaLabel}
              </motion.a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
