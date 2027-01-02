"use client";

import { Fragment } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import type { RichText, SiteContent } from "@/shared/content/siteContentSchema";
import { EditableImage, EditableRichText, EditableText } from "./editable";
import { useEdit } from "@/features/preview/lib/editContext";
import { HeroSparkle } from "@/features/landing/components/HeroSparkle";
import { cx } from "@/shared/lib/pathUtils";

const tickerSpanClass =
  "text-[0.6875rem] font-bold tracking-[0.1125rem] max-laptop:text-[0.625rem] max-phone:text-[0.5625rem] max-phone:tracking-[0.08125rem]";

export function Hero({ content }: { content: SiteContent }) {
  const { hero } = content;

  return (
    <section
      className="relative overflow-hidden [background:#edf8ff_radial-gradient(#1598e81c_0.05rem,#0000_0.05rem)_0_0/0.5rem_0.5rem]"
      id="home"
    >
      <div className="mx-auto grid w-[min(73.75rem,100%-6rem)] grid-cols-[1.04fr_1fr] items-center gap-12.5 pt-16 pb-18 wide:pt-19.5 wide:pb-21.25 max-laptop:w-[calc(100%-4rem)] max-laptop:gap-7.5 max-tablet:w-[calc(100%-2.75rem)] max-tablet:gap-6.25 max-tablet:pt-12 max-tablet:pb-16 max-phone:w-[calc(100%-2.5rem)] max-phone:grid-cols-1 max-phone:gap-11.25 max-phone:pt-8.75 max-phone:pb-14.5">
        <div>
          <div className="flex items-center gap-2.25 text-[0.5625rem] font-extrabold tracking-[0.090625rem] max-tablet:text-[0.5rem] max-tablet:tracking-[0.05625rem] max-phone:text-[0.48125rem] max-phone:tracking-[0.0625rem]">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#ff0000] shadow-[0_0_0_0.25rem_#08a99f14]"
              aria-hidden="true"
            />
            <EditableText fieldKey="hero.eyebrow" value={hero.eyebrow} />
          </div>
          <h1 className="mt-6.75 font-heading text-[clamp(4.875rem,7.8vw,6.9375rem)] leading-[0.88] font-extrabold tracking-[-0.1125rem] max-laptop:text-[5.4375rem] max-tablet:text-[4.375rem] max-tablet:tracking-[-0.0625rem] max-phone:mt-5.75 max-phone:text-[clamp(4.8125rem,19vw,6.875rem)] max-phone:tracking-[-0.0875rem]">
            <EditableRichText
              fieldKey="hero.heading"
              value={hero.heading}
              mode="color"
              multiline
            />
            <span className="mt-3.25 ml-2.5 inline-block rounded-[0.5625rem] border-2 border-navy bg-yellow px-2.5 py-1.75 align-top font-body text-[1.625rem] tracking-[-0.125rem] transform-[rotate(-10deg)] shadow-[0.1875rem_0.1875rem_0_var(--color-navy)] max-laptop:text-[1.3125rem] max-tablet:mt-2 max-tablet:px-1.75 max-tablet:py-1.25 max-tablet:text-[1.0625rem] max-tablet:tracking-[-0.0625rem] max-phone:mt-3 max-phone:px-2.25 max-phone:py-1.5 max-phone:text-[1.5rem]">
              <EditableText fieldKey="hero.edition" value={hero.edition} />
            </span>
          </h1>
          <div className="mt-6.75 text-[1.3125rem] font-extrabold tracking-[-0.040625rem] max-laptop:text-[1.125rem] max-tablet:text-[1.0625rem] max-tablet:leading-[1.4] max-phone:mt-6.25 max-phone:text-[1.25rem]">
            <EditableText fieldKey="hero.subtitle" value={hero.subtitle} />
          </div>
          <p className="mt-3.75 max-w-112.5 text-[0.8125rem] leading-[1.9] text-[#515f75] max-tablet:text-[0.75rem] max-tablet:leading-[1.8] max-phone:max-w-110 max-phone:text-[0.75rem]">
            <EditableText
              fieldKey="hero.paragraph"
              value={hero.paragraph}
              multiline
            />
          </p>
          <div className="mt-7 flex items-center gap-6.75 max-laptop:gap-4.5 max-tablet:mt-5.25 max-tablet:flex-wrap max-tablet:gap-3.5 max-phone:mt-6.25 max-phone:flex-nowrap max-phone:gap-5.5">
            <a
              className="inline-flex items-center justify-center gap-5 rounded-[0.4375rem] border-0 bg-yellow px-6.25 py-4.75 text-[0.75rem] leading-normal font-extrabold tracking-[0.025rem] text-navy [transition:transform_0.2s,box-shadow_0.2s,background_0.2s] hover:transform-[translateY(-0.1875rem)] hover:bg-[#ffe24e] hover:shadow-[0_0.4375rem_#101c491f] active:transform-[translateY(0.0625rem)] active:shadow-none max-laptop:px-4.5 max-laptop:py-4.25 max-phone:gap-4.25 max-phone:px-4.5 max-phone:py-4 max-phone:text-[0.625rem]"
              href="#register"
            >
              <EditableText
                fieldKey="hero.primaryCta"
                value={hero.primaryCta}
              />
              <ArrowUpRight size={20} aria-hidden="true" />
            </a>
            <a
              className="flex items-center gap-2.25 border-b border-[#101c4940] py-1.25 text-[0.75rem] font-bold hover:text-blue max-phone:gap-2 max-phone:text-[0.625rem]"
              href="#about"
            >
              <EditableText
                fieldKey="hero.secondaryCta"
                value={hero.secondaryCta}
              />
              <ArrowRight size={17} aria-hidden="true" />
            </a>
          </div>
          <div className="mt-7.5 flex items-center gap-3.25 text-[0.625rem] leading-[1.7] text-[#536078] max-tablet:mt-5.5 max-tablet:text-[0.5625rem] max-phone:mt-6 max-phone:text-[0.5625rem]">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#dceefb] text-blue">
              <Users size={19} aria-hidden="true" />
            </span>
            <span>
              <EditableText
                fieldKey="hero.footnoteLine1"
                value={hero.footnoteLine1}
              />
              <br />
              <strong className="font-semibold text-navy">
                <EditableText
                  fieldKey="hero.footnoteLine2"
                  value={hero.footnoteLine2}
                />
              </strong>
            </span>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-112.5 px-3 pt-1.25 pb-3.75 max-laptop:max-w-92.5 max-tablet:p-2.5 max-phone:w-[calc(100%-1.625rem)] max-phone:max-w-85 max-phone:px-2.5 max-phone:pt-1.25 max-phone:pb-3.75">
          <div className="absolute inset-[5%_-8%] rounded-full border border-dashed border-[#1598e85c] transform-[rotate(-25deg)]" />
          <HeroSparkle />
          <div className="relative overflow-hidden rounded-md border-[0.625rem] border-white transform-[rotate(5deg)] shadow-[0_1rem_1.875rem_#17397727] max-tablet:border-[0.4375rem] max-phone:border-8">
            <EditableImage
              fieldKey="hero.image"
              image={hero.image}
              priority
              className="h-auto w-full"
            />
          </div>
          <div className="absolute bottom-4.5 -left-7.5 flex items-center gap-3 rounded-md border-2 border-navy bg-yellow px-4.75 py-3.75 text-[0.6875rem] leading-normal font-bold transform-[rotate(-7deg)] shadow-[0.25rem_0.25rem_0_var(--color-navy)] max-laptop:bottom-0 max-laptop:-left-2.5 max-tablet:bottom-0 max-tablet:-left-2.5 max-tablet:px-3.25 max-tablet:py-2.5 max-tablet:text-[0.5rem] max-phone:bottom-3.25 max-phone:-left-3 max-phone:px-3.75 max-phone:py-3 max-phone:text-[0.5625rem]">
            <Sparkles size={20} aria-hidden="true" />
            <span>
              <EditableText
                fieldKey="hero.stickerLines.0"
                value={hero.stickerLines[0]}
              />
              <br />
              <EditableText
                fieldKey="hero.stickerLines.1"
                value={hero.stickerLines[1]}
              />
              <br />
              <b className="font-black">
                <EditableText
                  fieldKey="hero.stickerLines.2"
                  value={hero.stickerLines[2]}
                />
              </b>
            </span>
          </div>
          <span className="absolute right-5 -bottom-7.5 text-[0.5rem] font-bold tracking-[0.125rem] transform-[rotate(5deg)] max-tablet:text-[0.375rem] max-phone:right-0 max-phone:-bottom-4 max-phone:text-[0.4375rem]">
            <EditableText fieldKey="hero.artCaption" value={hero.artCaption} />
          </span>
        </div>
      </div>
    </section>
  );
}

export function Ticker({ items }: { items: RichText[] }) {
  const { editMode, updateField } = useEdit();
  return (
    <div
      className={`flex min-h-13.75 items-center bg-navy text-[1.25rem] whitespace-nowrap text-yellow max-tablet:min-h-12 ${editMode ? "gap-3" : "overflow-x-auto scrollbar-thin max-tablet:px-6 max-phone:px-4"}`}
      aria-hidden={editMode ? undefined : true}
    >
      <div
        className={`flex items-center gap-6.25 whitespace-nowrap ${editMode ? "min-w-0 flex-1 justify-center overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden" : "mx-auto w-max justify-center"}`}
      >
        {items.map((item, i) => (
          <Fragment key={i}>
            {editMode ? (
              <span
                className={cx(
                  "group relative inline-flex items-center",
                  tickerSpanClass,
                )}
              >
                <EditableText
                  fieldKey={`ticker.${i}`}
                  value={item.text}
                  className={tickerSpanClass}
                  textColorOnEdit="#000000"
                  onCommit={(text) =>
                    updateField(`ticker.${i}`, { text, ranges: [] })
                  }
                />
                <button
                  type="button"
                  className="absolute top-1/2 -right-5 grid h-4.5 w-4.5 cursor-pointer place-items-center rounded-full border-0 bg-admin-danger p-0 text-white opacity-0 transform-[translateY(-50%)] group-hover:opacity-100"
                  title="Remove ticker item"
                  onClick={() =>
                    updateField(
                      "ticker",
                      items.filter((_, j) => j !== i),
                    )
                  }
                >
                  <Trash2 size={12} />
                </button>
              </span>
            ) : (
              <EditableRichText
                fieldKey={`ticker.${i}`}
                value={item}
                mode="color"
                multiline={false}
                className={tickerSpanClass}
              />
            )}
            <Sparkles width={18} height={18} />
          </Fragment>
        ))}
      </div>
      {editMode && (
        <div className="flex shrink-0 items-center border-l border-yellow/30 bg-navy px-3 py-1.5">
          <button
            type="button"
            className="flex-none cursor-pointer rounded-full border border-dashed border-yellow bg-transparent px-3 py-1.25 font-body text-[0.625rem] font-extrabold tracking-[0.0625rem] text-yellow"
            onClick={() =>
              updateField("ticker", [
                ...items,
                { text: "NEW ITEM", ranges: [] },
              ])
            }
          >
            + Add item
          </button>
        </div>
      )}
    </div>
  );
}
