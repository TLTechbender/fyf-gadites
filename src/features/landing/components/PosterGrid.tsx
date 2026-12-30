"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Poster } from "@/shared/content/siteContentSchema";
import { POSTER_IMAGE_SIZES } from "@/shared/lib/imageSizes";
import { SPRING, posterFan, usePointerTilt } from "../lib/motionVariants";
import { useRevealInView } from "../hooks/useRevealInView";
import { PosterLightbox } from "./PosterLightbox";

function PosterCard({
  poster,
  index,
  onOpen,
}: {
  poster: Poster;
  index: number;
  onOpen: () => void;
}) {
  const reduced = useReducedMotion();
  const { ref, inView } = useRevealInView<HTMLDivElement>(0.15);
  const tilt = usePointerTilt(5);
  const enterRot = index % 2 === 0 ? -3 : 3;
  return (
    <motion.div
      ref={ref}
      className={`rounded-[0.625rem] bg-white p-2 shadow-[0_0.1875rem_0.5625rem_#101c4908] [transition:transform_0.25s] hover:transform-[translateY(-0.3125rem)] max-phone:flex-[0_0_80%] max-phone:snap-start ${index === 3 ? " col-start-1 col-end-2" : index === 4 ? " col-start-2 col-end-3" : ""}`}
      variants={posterFan(enterRot)}
      initial={reduced ? false : "hidden"}
      animate={reduced ? undefined : inView ? "visible" : "hidden"}
      whileHover={
        reduced ? undefined : { rotate: 3, transition: { ...SPRING, delay: 0 } }
      }
      transition={{ ...SPRING, delay: (index % 3) * 0.08 }}
      {...(reduced
        ? {}
        : {
            style: { ...tilt.style },
            onPointerMove: tilt.onPointerMove,
            onPointerLeave: tilt.onPointerLeave,
          })}
    >
      <button
        type="button"
        className="block w-full cursor-zoom-in border-0 bg-transparent p-0"
        onClick={onOpen}
        aria-label={`View ${poster.caption}`}
      >
        <Image
          src={poster.image.url}
          alt={poster.image.alt || poster.caption}
          width={poster.image.width}
          height={poster.image.height}
          sizes={POSTER_IMAGE_SIZES}
          loading="lazy"
          quality={85}
          className="aspect-4/5 h-auto w-full rounded-md bg-[#e3ecf1] object-contain"
        />
      </button>
      <div className="flex items-center justify-between gap-2.5 px-2.25 pt-4 pb-2.5 text-[0.75rem] font-bold max-tablet:px-1.25 max-tablet:py-3 max-tablet:text-[0.625rem] max-phone:px-1.75 max-phone:pt-4 max-phone:pb-2.75 max-phone:text-[0.75rem]">
        {poster.caption}
        <ArrowUpRight size={19} aria-hidden="true" />
      </div>
    </motion.div>
  );
}

export function PosterGrid({ posters }: { posters: Poster[] }) {
  const [active, setActive] = useState<number | null>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const galleryY = useTransform(scrollYProgress, [0, 1], [0, -18]);

  return (
    <>
      <motion.div
        ref={sectionRef}
        className="grid grid-cols-3 gap-5.5 max-tablet:gap-3.75 max-phone:-mr-5 max-phone:flex max-phone:gap-3.75 max-phone:overflow-x-auto max-phone:pr-5 max-phone:pb-3.5 max-phone:snap-x max-phone:snap-mandatory"
        style={reduced ? undefined : { y: galleryY }}
      >
        {posters.map((poster, i) => (
          <PosterCard
            key={i}
            poster={poster}
            index={i}
            onOpen={() => setActive(i)}
          />
        ))}
      </motion.div>
      <AnimatePresence>
        {active !== null && (
          <PosterLightbox
            posters={posters}
            index={active}
            onChange={setActive}
            onClose={() => setActive(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
