"use client";

import { ArrowUpRight } from "lucide-react";
import type { SiteContent } from "@/shared/content/siteContentSchema";
import { EditableText } from "./editable";

const containerClass =
  "mx-auto w-[min(73.75rem,100%-6rem)] max-laptop:w-[calc(100%-4rem)] max-tablet:w-[calc(100%-2.75rem)] max-phone:w-[calc(100%-2.5rem)]";
const closingSpan =
  "text-[0.5625rem] font-bold tracking-[0.1125rem] text-[#9db9da] max-phone:text-[0.5rem] max-phone:tracking-[0.075rem]";

export function Closing({ content }: { content: SiteContent }) {
  const { closing } = content;
  return (
    <section className="relative overflow-hidden bg-navy py-15.75 text-center bg-[radial-gradient(#ffffff0b_0.0625rem,#0000_0.0625rem)] bg-size-[0.75rem_0.75rem] max-phone:py-12">
      <div className={containerClass}>
        <span className={closingSpan}>
          <EditableText fieldKey="closing.eyebrow" value={closing.eyebrow} />
        </span>
        <h2 className="m-[1.125rem_0_1.625rem] text-[2.6875rem] leading-[1.13] font-extrabold tracking-[-0.1125rem] text-white max-phone:text-[2.1875rem]">
          <EditableText
            fieldKey="closing.headingLine1"
            value={closing.headingLine1}
            className={closingSpan}
          />
          <br />
          <EditableText
            fieldKey="closing.headingLine2"
            value={closing.headingLine2}
            className={closingSpan}
          />{" "}
          <em className="text-yellow not-italic">
            <EditableText
              fieldKey="closing.emphasis"
              value={closing.emphasis}
              className={closingSpan}
            />
          </em>
        </h2>
        <a
          className="inline-flex items-center justify-center gap-5 rounded-[0.4375rem] border-0 bg-yellow px-5 py-3.75 text-[0.625rem] leading-normal font-extrabold tracking-[0.025rem] text-navy [transition:transform_0.2s,box-shadow_0.2s,background_0.2s] hover:transform-[translateY(-0.1875rem)] hover:bg-[#ffe24e] hover:shadow-[0_0.4375rem_#101c491f] active:transform-[translateY(0.0625rem)] active:shadow-none"
          href="#register"
        >
          <EditableText
            fieldKey="closing.ctaLabel"
            value={closing.ctaLabel}
            className={closingSpan}
          />
          <ArrowUpRight size={19} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

export function Footer({ content }: { content: SiteContent }) {
  const { footer } = content;
  return (
    <footer
      className={`${containerClass} flex items-center justify-between gap-6.25 py-8.25 max-phone:flex-wrap max-phone:gap-5 max-phone:py-7`}
    >
      <a
        href="#home"
        className="relative inline-block text-[2.0625rem] leading-none font-black tracking-[-0.1875rem] max-phone:text-[1.875rem]"
      >
        <EditableText fieldKey="footer.brandMain" value={footer.brandMain} />
        <span className="ml-1.75 inline-block rounded-sm bg-yellow px-1.5 py-1 align-middle text-[0.75rem] tracking-[-0.03125rem] transform-[rotate(-9deg)] max-phone:ml-1 max-phone:text-[0.625rem]">
          <EditableText
            fieldKey="footer.brandEdition"
            value={footer.brandEdition}
          />
        </span>
      </a>
      <p className="mr-auto ml-3.75 text-[0.625rem] leading-[1.9] text-[#535e75] max-tablet:ml-0 max-phone:m-0 max-phone:text-[0.5625rem]">
        <EditableText
          fieldKey="footer.line1"
          value={footer.line1}
          className="text-muted"
        />
        <br />
        <span className="text-muted">
          <EditableText fieldKey="footer.line2" value={footer.line2} />
        </span>
      </p>
      <a
        className="text-[0.625rem] font-semibold max-phone:ml-auto max-phone:text-[0.5625rem]"
        href="#home"
      >
        <EditableText
          fieldKey="footer.backToTopLabel"
          value={footer.backToTopLabel}
        />
      </a>
    </footer>
  );
}
