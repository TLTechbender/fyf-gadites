"use client";

import type { SiteContent } from "@/shared/content/siteContentSchema";
import { Header } from "./header";
import { Hero, Ticker } from "./hero";
import { About, Gallery } from "./about";
import { Registration } from "./registration";
import { Closing, Footer } from "./closing";

/**
 * The complete public page. Rendered on `/` for visitors and inside the
 * admin's preview iframe, where `EditContext` turns text and images
 * into editable fields.
 */
export function LandingPage({ content }: { content: SiteContent }) {
  return (
    <>
      <a
        className="fixed -top-22.5 left-5 z-50 rounded-md bg-yellow p-3.5 focus:top-2.5"
        href="#main"
      >
        Skip to content
      </a>
      <Header content={content} />
      <main id="main">
        <Hero content={content} />
        <Ticker items={content.ticker} />
        <About content={content} />
        <Gallery content={content} />
        <Registration content={content} />
        <Closing content={content} />
      </main>
      <Footer content={content} />
    </>
  );
}
