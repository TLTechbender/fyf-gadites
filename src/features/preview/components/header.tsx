"use client";

import { ArrowUpRight } from "lucide-react";
import type { SiteContent } from "@/shared/content/siteContentSchema";
import { EditableText } from "./editable";
import { MobileMenu } from "@/features/landing/components/MobileMenu";

export function Header({ content }: { content: SiteContent }) {
  const { nav } = content;

  return (
    <header className="sticky top-0 z-30 border-b border-[#101c490d] bg-[#fffef9f5] backdrop-blur-[0.875rem] max-tablet:z-50">
      <nav
        className="relative mx-auto flex h-22.75 w-[min(73.75rem,100%-6rem)] items-center justify-between max-laptop:w-[calc(100%-4rem)] max-tablet:h-19 max-tablet:w-[calc(100%-2.75rem)] max-phone:h-18.25 max-phone:w-[calc(100%-2.5rem)]"
        aria-label="Main navigation"
      >
        <a
          href="#home"
          className="relative inline-block pb-3.5 text-[2.625rem] leading-none font-black tracking-[-0.1875rem] max-tablet:text-[2.25rem] max-phone:text-[2.1875rem]"
          aria-label={`${nav.brandMain} ${nav.brandEdition} home`}
        >
          <EditableText fieldKey="nav.brandMain" value={nav.brandMain} />
          <span className="ml-1.75 inline-block rounded-sm bg-yellow px-1.5 py-1 align-middle text-[0.9375rem] tracking-[-0.03125rem] transform-[rotate(-9deg)]">
            <EditableText
              fieldKey="nav.brandEdition"
              value={nav.brandEdition}
            />
          </span>
          <span className="absolute bottom-0 left-px text-[0.4375rem] tracking-[0.0625rem] whitespace-nowrap max-phone:text-[0.375rem]">
            <EditableText
              fieldKey="nav.brandCaption"
              value={nav.brandCaption}
            />
          </span>
        </a>
        <div className="flex gap-9 text-[0.8125rem] font-semibold max-tablet:hidden">
          {nav.links.map((link, i) => (
            <a key={link.href} href={link.href} className="hover:text-blue">
              <EditableText
                fieldKey={`nav.links.${i}.label`}
                value={link.label}
              />
            </a>
          ))}
        </div>
        <a
          className="inline-flex items-center justify-center gap-4 rounded-[0.4375rem] border-0 bg-navy px-4.5 py-3 text-[0.75rem] leading-normal font-extrabold tracking-[0.025rem] text-white [transition:transform_0.2s,box-shadow_0.2s,background_0.2s] hover:transform-[translateY(-0.1875rem)] hover:shadow-[0_0.4375rem_#101c491f] active:transform-[translateY(0.0625rem)] active:shadow-none max-tablet:hidden"
          href="#register"
        >
          <EditableText
            fieldKey="nav.ctaLabel"
            value={nav.ctaLabel}
            textColorOnEdit="#14161a"
          />
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
        <MobileMenu nav={nav} />
      </nav>
    </header>
  );
}
