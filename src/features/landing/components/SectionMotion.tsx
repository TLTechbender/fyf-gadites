"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import type { SiteContent } from "@/shared/content/siteContentSchema";
import {
  EASE,
  SPRING,
  cardDeck,
  doodleEnter,
  emphasisPop,
  fadeIn,
  iconPop,
  numberPop,
  softRise,
  springPop,
  usePointerTilt,
} from "../lib/motionVariants";
import { useRevealInView } from "../hooks/useRevealInView";
import { LineMaskHeading } from "./LineMaskHeading";

const container =
  "mx-auto w-[min(73.75rem,100%-6rem)] max-laptop:w-[calc(100%-4rem)] max-tablet:w-[calc(100%-2.75rem)] max-phone:w-[calc(100%-2.5rem)]";
const eyebrowBlue =
  "flex items-center gap-2.25 text-[0.5625rem] font-extrabold tracking-[0.090625rem] text-[#0869ad] max-tablet:text-[0.5rem] max-tablet:tracking-[0.05625rem] max-phone:text-[0.48125rem] max-phone:tracking-[0.0625rem]";
const closingSpan =
  "text-[0.5625rem] font-bold tracking-[0.1125rem] text-[#9db9da] max-phone:text-[0.5rem] max-phone:tracking-[0.075rem]";

/** Registration section with subtle two-column parallax (reversible by scroll). */
export function RegistrationParallax({
  intro,
  form,
}: {
  intro: ReactNode;
  form: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const introY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const formY = useTransform(scrollYProgress, [0, 1], [0, 24]);
  return (
    <section
      ref={ref}
      className="mx-auto grid w-[min(73.75rem,100%-6rem)] grid-cols-[0.87fr_1.13fr] items-start gap-22.5 py-25 max-laptop:w-[calc(100%-4rem)] max-laptop:gap-12.5 max-tablet:w-[calc(100%-2.75rem)] max-tablet:grid-cols-[0.8fr_1.2fr] max-tablet:gap-7.5 max-tablet:py-16.25 max-phone:w-[calc(100%-2.5rem)] max-phone:grid-cols-1 max-phone:gap-7.5 max-phone:py-13.75"
      id="register"
    >
      <motion.div style={reduced ? undefined : { y: introY }}>
        {intro}
      </motion.div>
      <motion.div style={reduced ? undefined : { y: formY }}>{form}</motion.div>
    </section>
  );
}

/** About section with heading/cards parallax. */
export function AboutParallax({
  heading,
  features,
}: {
  heading: ReactNode;
  features: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const headY = useTransform(scrollYProgress, [0, 1], [0, -20]);
  const cardsY = useTransform(scrollYProgress, [0, 1], [0, 18]);
  return (
    <section
      ref={ref}
      className={`${container} py-22.5 max-tablet:py-16.25 max-phone:py-13.75`}
      id="about"
    >
      <motion.div style={reduced ? undefined : { y: headY }}>
        {heading}
      </motion.div>
      <motion.div
        className="grid grid-cols-[1fr_1.08fr_1fr] gap-4.5 max-tablet:gap-3.25 max-phone:grid-cols-1 max-phone:gap-3.5"
        style={reduced ? undefined : { y: cardsY }}
      >
        {features}
      </motion.div>
    </section>
  );
}

/** Feature card with deck entrance, spring icon/number and desktop 3D tilt. */
export function FeatureCardMotion({
  children,
  index,
  className,
  icon,
  number,
}: {
  children: ReactNode;
  index: number;
  className: string;
  icon: ReactNode;
  number: string;
}) {
  const reduced = useReducedMotion();
  const { ref, inView } = useRevealInView<HTMLElement>(0.15);
  const tilt = usePointerTilt(5);
  return (
    <motion.article
      ref={ref}
      className={className}
      variants={cardDeck(index === 0 ? -2 : index === 2 ? 2 : 0)}
      initial={reduced ? false : "hidden"}
      animate={reduced ? undefined : inView ? "visible" : "hidden"}
      whileHover={reduced ? undefined : { y: -6 }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: EASE }}
      {...(reduced
        ? {}
        : {
            style: tilt.style,
            onPointerMove: tilt.onPointerMove,
            onPointerLeave: tilt.onPointerLeave,
          })}
    >
      <motion.div
        className="mb-7.25 flex items-center justify-between max-tablet:mb-5 max-phone:mb-3.5"
        variants={fadeIn}
        initial={reduced ? false : "hidden"}
        animate={reduced ? undefined : inView ? "visible" : "hidden"}
        transition={{ delay: index * 0.1 + 0.1 }}
      >
        <motion.span
          className="font-heading text-[1.875rem] font-semibold opacity-27 max-phone:text-[1.625rem]"
          variants={iconPop}
          initial={reduced ? false : "hidden"}
          animate={reduced ? undefined : inView ? "visible" : "hidden"}
          transition={{ ...SPRING, delay: index * 0.1 + 0.15 }}
          style={{ display: "inline-flex" }}
        >
          {icon}
        </motion.span>
        <motion.span
          className="font-heading text-[1.875rem] font-semibold opacity-27 before:content-[attr(data-number)] max-phone:text-[1.625rem]"
          data-number={number}
          aria-hidden="true"
          variants={numberPop}
          initial={reduced ? false : "hidden"}
          animate={reduced ? undefined : inView ? "visible" : "hidden"}
          transition={{ ...SPRING, delay: index * 0.1 + 0.2 }}
        />
      </motion.div>
      {children}
    </motion.article>
  );
}

/** About heading with line-mask + paragraph slide. */
export function AboutHeadingMotion({
  eyebrow,
  line1,
  line2,
  paragraph,
}: {
  eyebrow: string;
  line1: string;
  line2: string;
  paragraph: string;
}) {
  const reduced = useReducedMotion();
  const { ref, inView } = useRevealInView<HTMLDivElement>(0.2);
  return (
    <div
      ref={ref}
      className="mb-9.5 grid grid-cols-[1.3fr_1fr] items-end gap-16.25 max-tablet:gap-7.5 max-phone:mb-6.75 max-phone:grid-cols-1 max-phone:gap-5"
    >
      <div>
        <motion.span
          className={eyebrowBlue}
          variants={softRise(12)}
          initial={reduced ? false : "hidden"}
          animate={reduced ? undefined : inView ? "visible" : "hidden"}
          transition={{ duration: 0.45, ease: EASE }}
        >
          {eyebrow}
        </motion.span>
        <h2 className="mt-3.75 text-[2.75rem] leading-[1.13] font-extrabold tracking-[-0.1125rem] max-tablet:text-[2.25rem] max-phone:mt-3.25 max-phone:text-[2.1875rem] max-phone:tracking-[-0.08125rem]">
          <LineMaskHeading
            value={{ text: `${line1}\n${line2}`, ranges: [] }}
            className="text-[#098b83]"
          />
        </h2>
      </div>
      <motion.p
        className="pb-0.75 text-[0.8125rem] leading-[1.9] text-[#62687b] max-tablet:text-[0.75rem] max-phone:text-[0.75rem] max-phone:leading-[1.9]"
        variants={softRise(18)}
        initial={reduced ? false : "hidden"}
        animate={reduced ? undefined : inView ? "visible" : "hidden"}
        transition={{ duration: 0.55, delay: 0.18, ease: EASE }}
      >
        {paragraph}
      </motion.p>
    </div>
  );
}

/** Gallery section title with line-mask. */
export function GalleryTitleMotion({
  eyebrow,
  line1,
  line2,
  para1,
  para2,
}: {
  eyebrow: string;
  line1: string;
  line2: string;
  para1: string;
  para2: string;
}) {
  const reduced = useReducedMotion();
  const { ref, inView } = useRevealInView<HTMLDivElement>(0.2);
  return (
    <div
      ref={ref}
      className="mb-8.25 flex items-end justify-between gap-6.25 max-phone:mb-6.25 max-phone:block"
    >
      <div>
        <motion.span
          className={eyebrowBlue}
          variants={softRise(12)}
          initial={reduced ? false : "hidden"}
          animate={reduced ? undefined : inView ? "visible" : "hidden"}
          transition={{ duration: 0.45, ease: EASE }}
        >
          {eyebrow}
        </motion.span>
        <h2 className="mt-3.5 text-[2.25rem] leading-[1.13] font-extrabold tracking-[-0.1125rem] max-tablet:text-[1.9375rem] max-phone:text-[2rem] max-phone:tracking-[-0.08125rem]">
          <LineMaskHeading value={{ text: `${line1}\n${line2}`, ranges: [] }} />
        </h2>
      </div>
      <motion.p
        className="text-[0.75rem] leading-[1.9] text-[#62687b] max-phone:mt-4.25 max-phone:text-[0.6875rem]"
        variants={softRise(18)}
        initial={reduced ? false : "hidden"}
        animate={reduced ? undefined : inView ? "visible" : "hidden"}
        transition={{ duration: 0.55, delay: 0.18, ease: EASE }}
      >
        {para1}
        <br />
        {para2}
      </motion.p>
    </div>
  );
}

/** Ticker: scroll-linked horizontal drift + sequential Sparkles pulse. */
export function TickerMotion({ items }: { items: SiteContent["ticker"] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const x = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const { ref: setInEl, inView } = useRevealInView<HTMLDivElement>(0.4);
  return (
    <div
      ref={ref}
      className="flex min-h-13.75 items-center overflow-x-auto scrollbar-thin bg-navy text-[1.25rem] whitespace-nowrap text-yellow max-tablet:min-h-12 max-tablet:px-6 max-phone:px-4"
      aria-hidden="true"
    >
      <motion.div
        className="mx-auto flex w-max items-center justify-center gap-6.25 whitespace-nowrap"
        ref={setInEl}
        style={reduced ? undefined : { x }}
      >
        {items.map((item, i) => (
          <span
            key={i}
            style={{ display: "contents" }}
            className="text-[0.6875rem] font-bold tracking-[0.1125rem] max-laptop:text-[0.625rem] max-phone:text-[0.5625rem] max-phone:tracking-[0.08125rem]"
          >
            <span className="text-[0.6875rem] font-bold tracking-[0.1125rem] max-laptop:text-[0.625rem] max-phone:text-[0.5625rem] max-phone:tracking-[0.08125rem]">
              {item.text}
            </span>
            <motion.svg
              width={18}
              height={18}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              animate={
                reduced
                  ? undefined
                  : inView
                    ? { scale: [1, 1.25, 1], rotate: [0, 20, 0] }
                    : { scale: 1 }
              }
              transition={{ duration: 0.5, delay: i * 0.08, ease: EASE }}
            >
              <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
            </motion.svg>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/** Doodle with sway-in and continuously twirling sparkles. */
export function DoodleMotion({
  line1,
  line2,
}: {
  line1: string;
  line2: string;
}) {
  const reduced = useReducedMotion();
  const { ref, inView } = useRevealInView<HTMLDivElement>(0.2);
  return (
    <motion.div
      ref={ref}
      className="relative mt-16 ml-11.25 inline-block font-heading text-[3.25rem] leading-[0.9] font-bold text-muted italic transform-[rotate(-9deg)] max-tablet:ml-6.25 max-tablet:text-[2.8125rem] max-phone:hidden"
      aria-hidden="true"
      variants={doodleEnter}
      initial={reduced ? false : "hidden"}
      animate={reduced ? undefined : inView ? "visible" : "hidden"}
      transition={{ duration: 0.65, delay: 0.3, ease: EASE }}
    >
      {line1}
      <br />
      <span className="text-blue">{line2}</span>{" "}
      <motion.svg
        className="absolute top-3.75 -right-15 text-teal max-tablet:-right-10"
        width={35}
        height={35}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        animate={reduced ? undefined : { rotate: 360 }}
        transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
      >
        <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
      </motion.svg>
    </motion.div>
  );
}

/** Closing section: line-mask headline + *Trybe* spring + glow + CTA. */
export function ClosingMotion({
  content,
}: {
  content: SiteContent["closing"];
}) {
  const reduced = useReducedMotion();
  const { ref, inView } = useRevealInView<HTMLDivElement>(0.25);
  return (
    <section className="relative overflow-hidden bg-navy py-15.75 text-center bg-[radial-gradient(#ffffff0b_0.0625rem,#0000_0.0625rem)] bg-size-[0.75rem_0.75rem] max-phone:py-12">
      <motion.div
        ref={ref}
        className={container}
        variants={fadeIn}
        initial={reduced ? false : "hidden"}
        animate={reduced ? undefined : inView ? "visible" : "hidden"}
        transition={{ duration: 0.4 }}
      >
        <motion.span
          className={closingSpan}
          variants={softRise(14)}
          initial={reduced ? false : "hidden"}
          animate={reduced ? undefined : inView ? "visible" : "hidden"}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {content.eyebrow}
        </motion.span>
        <h2 className="m-[1.125rem_0_1.625rem] text-[2.6875rem] leading-[1.13] font-extrabold tracking-[-0.1125rem] text-white max-phone:text-[2.1875rem]">
          <LineMaskHeading
            value={{
              text: `${content.headingLine1}\n${content.headingLine2}`,
              ranges: [],
            }}
            className={closingSpan}
          />
          <motion.em
            className="text-yellow not-italic"
            variants={emphasisPop}
            initial={reduced ? false : "hidden"}
            animate={reduced ? undefined : inView ? "visible" : "hidden"}
            transition={{ ...SPRING, delay: 0.42 }}
          >
            {content.emphasis}
          </motion.em>
        </h2>
        <motion.a
          className="inline-flex items-center justify-center gap-5 rounded-[0.4375rem] border-0 bg-yellow px-5 py-3.75 text-[0.625rem] leading-normal font-extrabold tracking-[0.025rem] text-navy [transition:transform_0.2s,box-shadow_0.2s,background_0.2s] hover:transform-[translateY(-0.1875rem)] hover:bg-[#ffe24e] hover:shadow-[0_0.4375rem_#101c491f] active:transform-[translateY(0.0625rem)] active:shadow-none"
          href="#register"
          variants={springPop}
          initial={reduced ? false : "hidden"}
          animate={reduced ? undefined : inView ? "visible" : "hidden"}
          whileHover={reduced ? undefined : { scale: 1.04, y: -2 }}
          whileTap={reduced ? undefined : { scale: 0.97 }}
          transition={{ ...SPRING, delay: 0.5 }}
        >
          {content.ctaLabel}
        </motion.a>
      </motion.div>
    </section>
  );
}

/** Footer: staggered rise + arrow nudge. */
export function FooterMotion({ content }: { content: SiteContent["footer"] }) {
  const reduced = useReducedMotion();
  const { ref, inView } = useRevealInView<HTMLElement>(0);
  const item = (delay: number) => ({
    variants: softRise(14),
    initial: reduced ? false : "hidden",
    animate: reduced ? undefined : inView ? "visible" : "hidden",
    transition: { duration: 0.5, delay, ease: EASE },
  });
  return (
    <footer
      ref={ref}
      className={`${container} flex items-center justify-between gap-6.25 py-8.25 max-phone:flex-wrap max-phone:gap-5 max-phone:py-7`}
    >
      <motion.a
        href="#home"
        className="relative inline-block text-[2.0625rem] leading-none font-black tracking-[-0.1875rem] max-phone:text-[1.875rem]"
        {...item(0)}
      >
        {content.brandMain}
        <span className="ml-1.75 inline-block rounded-sm bg-yellow px-1.5 py-1 align-middle text-[0.75rem] tracking-[-0.03125rem] transform-[rotate(-9deg)] max-phone:ml-1 max-phone:text-[0.625rem]">
          {content.brandEdition}
        </span>
      </motion.a>
      <motion.p
        className="mr-auto ml-3.75 text-[0.625rem] leading-[1.9] text-[#535e75] max-tablet:ml-0 max-phone:m-0 max-phone:text-[0.5625rem]"
        {...item(0.08)}
      >
        {content.line1}
        <br />
        <span className="text-muted">{content.line2}</span>
      </motion.p>
      <motion.a
        className="text-[0.625rem] font-semibold max-phone:ml-auto max-phone:text-[0.5625rem]"
        href="#home"
        {...item(0.16)}
        whileHover={reduced ? undefined : { y: -3 }}
      >
        {content.backToTopLabel}
      </motion.a>
    </footer>
  );
}
