import type { Metadata } from "next";
import { cache } from "react";
import { LandingPage } from "@/components/landing/LandingPage";
import { getStore } from "@/lib/store";
import { seedContent } from "@/content/seed";

export const dynamic = "force-dynamic";

const getLiveContent = cache(async () => {
  try {
    const edition = await getStore().getLiveEdition();
    return edition?.published ?? seedContent;
  } catch {
    // Database unreachable: still serve a complete page.
    return seedContent;
  }
});

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getLiveContent();
  return {
    title: seo.title,
    description: seo.description,
    openGraph: {
      title: seo.ogTitle,
      description: seo.ogDescription,
      type: "website",
      images: [
        {
          url: seo.ogImage.url,
          width: seo.ogImage.width,
          height: seo.ogImage.height,
          alt: seo.ogImage.alt,
        },
      ],
    },
    twitter: { card: seo.twitterCard },
    icons: { icon: seo.favicon.url },
  };
}

export default async function Home() {
  const content = await getLiveContent();
  return <LandingPage content={content} />;
}
