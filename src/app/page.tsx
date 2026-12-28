import type { Metadata } from "next";
import { PublicLandingPage } from "@/features/landing/components/PublicLandingPage";
import { SiteInactive } from "@/features/landing/components/SiteInactive";
import { store } from "@/shared/lib/supabaseStore";
import { AppProviders } from "@/shared/lib/queryClientProvider";


export const revalidate = 3600;

const inactiveMetadata: Metadata = {
  title: "FYF — Registration Currently Inactive",
  description:
    "This page isn't active right now. The current season may have wrapped up, or we're cooking up the next one. Please check back soon.",
  alternates: { canonical: "/" },
};

async function getLiveContent() {
  try {
    const edition = await store.getLiveEdition();
    return edition?.published ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const content = await getLiveContent();
  if (!content) return inactiveMetadata;
  const { seo } = content;
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: "/" },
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
  if (!content) return <SiteInactive />;
  return (
    <AppProviders>
      <PublicLandingPage content={content} />
    </AppProviders>
  );
}
