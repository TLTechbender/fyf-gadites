import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import {
  toSegments,
  type RichText,
  type SiteContent,
} from "@/shared/content/siteContentSchema";
import { HERO_IMAGE_SIZES } from "@/shared/lib/imageSizes";
import { MobileMenu } from "./MobileMenu";
import { HeroAccentMotion, HeroArtMotion, HeroCopyMotion } from "./HeroMotion";
import { HeroSparkle } from "./HeroSparkle";
import { LineMaskHeading } from "./LineMaskHeading";
import { Reveal } from "./Reveal";
import { PosterGrid } from "./PosterGrid";
import { RegistrationForm } from "./RegistrationForm";
import {
  AboutHeadingMotion,
  AboutParallax,
  ClosingMotion,
  DoodleMotion,
  FeatureCardMotion,
  FooterMotion,
  GalleryTitleMotion,
  RegistrationParallax,
  TickerMotion,
} from "./SectionMotion";

const featureIcons = {
  users: Users,
  compass: Compass,
  "graduation-cap": GraduationCap,
} as const;

const featureCards = [
  "relative overflow-hidden rounded-xl bg-[#eaf5ff] p-[1.75rem_1.6875rem_1.9375rem] [transition:transform_0.25s] hover:transform-[translateY(-0.3125rem)] max-laptop:p-[1.5rem_1.25rem] max-tablet:p-[1.25rem_1rem] max-phone:min-h-41.25 max-phone:p-[1.4375rem_1.5rem]",
  "relative overflow-hidden rounded-xl bg-[#fff5c4] p-[1.75rem_1.6875rem_1.9375rem] transform-[rotate(-1.5deg)] [transition:transform_0.25s] hover:transform-[rotate(0deg)_translateY(-0.3125rem)] max-laptop:p-[1.5rem_1.25rem] max-tablet:p-[1.25rem_1rem] max-phone:min-h-41.25 max-phone:p-[1.4375rem_1.5rem] max-phone:transform-[rotate(-1deg)]",
  "relative overflow-hidden rounded-xl bg-admin-teal-soft p-[1.75rem_1.6875rem_1.9375rem] [transition:transform_0.25s] hover:transform-[translateY(-0.3125rem)] max-laptop:p-[1.5rem_1.25rem] max-tablet:p-[1.25rem_1rem] max-phone:min-h-41.25 max-phone:p-[1.4375rem_1.5rem]",
] as const;

function StyledText({ value }: { value: RichText }) {
  return (
    <span>
      {toSegments(value).map((seg, i) => (
        <span
          key={i}
          className={
            seg.decorate
              ? "relative isolate inline-block after:absolute after:right-[-0.06em] after:bottom-[0.04em] after:left-[-0.06em] after:-z-1 after:h-[0.22em] after:bg-yellow after:transform-[rotate(-2deg)] after:content-['']"
              : undefined
          }
          style={seg.color ? { color: seg.color } : undefined}
        >
          {seg.text}
        </span>
      ))}
    </span>
  );
}

/** Pure Server Component page; motion is added via thin client wrappers. */
export function PublicLandingPage({ content }: { content: SiteContent }) {
  const { nav, hero, about, gallery, registration, closing, footer } = content;
  return (
    <>
      <a
        className="fixed -top-22.5 left-5 z-50 rounded-md bg-yellow p-3.5 focus:top-2.5"
        href="#main"
      >
        Skip to content
      </a>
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
            {nav.brandMain}
            <span className="ml-1.75 inline-block rounded-sm bg-yellow px-1.5 py-1 align-middle text-[0.9375rem] tracking-[-0.03125rem] transform-[rotate(-9deg)]">
              {nav.brandEdition}
            </span>
            <span className="absolute bottom-0 left-px text-[0.4375rem] tracking-[0.0625rem] whitespace-nowrap max-phone:text-[0.375rem]">
              {nav.brandCaption}
            </span>
          </a>
          <div className="flex gap-9 text-[0.8125rem] font-semibold max-tablet:hidden">
            {nav.links.map((link) => (
              <a key={link.href} href={link.href} className="hover:text-blue">
                {link.label}
              </a>
            ))}
          </div>
          <a
            className="inline-flex items-center justify-center gap-4 rounded-[0.4375rem] border-0 bg-navy px-4.5 py-3 text-[0.75rem] leading-normal font-extrabold tracking-[0.025rem] text-white [transition:transform_0.2s,box-shadow_0.2s,background_0.2s] hover:transform-[translateY(-0.1875rem)] hover:shadow-[0_0.4375rem_#101c491f] active:transform-[translateY(0.0625rem)] active:shadow-none max-tablet:hidden"
            href="#register"
          >
            {nav.ctaLabel} <ArrowUpRight size={17} aria-hidden="true" />
          </a>
          <MobileMenu nav={nav} />
        </nav>
      </header>

      <main id="main">
        <section
          className="relative overflow-hidden [background:#edf8ff_radial-gradient(#1598e81c_0.05rem,#0000_0.05rem)_0_0/0.5rem_0.5rem]"
          id="home"
        >
          <div className="mx-auto grid w-[min(73.75rem,100%-6rem)] grid-cols-[1.04fr_1fr] items-center gap-12.5 pt-16 pb-18 wide:pt-19.5 wide:pb-21.25 max-laptop:w-[calc(100%-4rem)] max-laptop:gap-7.5 max-tablet:w-[calc(100%-2.75rem)] max-tablet:gap-6.25 max-tablet:pt-12 max-tablet:pb-16 max-phone:w-[calc(100%-2.5rem)] max-phone:grid-cols-1 max-phone:gap-11.25 max-phone:pt-8.75 max-phone:pb-14.5">
            <div>
              <HeroCopyMotion>
                <div className="flex items-center gap-2.25 text-[0.5625rem] font-extrabold tracking-[0.090625rem] max-tablet:text-[0.5rem] max-tablet:tracking-[0.05625rem] max-phone:text-[0.48125rem] max-phone:tracking-[0.0625rem]">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#ff0000] shadow-[0_0_0_0.25rem_#08a99f14]"
                    aria-hidden="true"
                  />
                  {hero.eyebrow}
                </div>
                <h1 className="mt-6.75 font-heading text-[clamp(4.875rem,7.8vw,6.9375rem)] leading-[0.88] font-extrabold tracking-[-0.1125rem] max-laptop:text-[5.4375rem] max-tablet:text-[4.375rem] max-tablet:tracking-[-0.0625rem] max-phone:mt-5.75 max-phone:text-[clamp(4.8125rem,19vw,6.875rem)] max-phone:tracking-[-0.0875rem]">
                  <StyledText value={hero.heading} />
                  <span className="mt-3.25 ml-2.5 inline-block rounded-[0.5625rem] border-2 border-navy bg-yellow px-2.5 py-1.75 align-top font-body text-[1.625rem] tracking-[-0.125rem] transform-[rotate(-10deg)] shadow-[0.1875rem_0.1875rem_0_var(--color-navy)] max-laptop:text-[1.3125rem] max-tablet:mt-2 max-tablet:px-1.75 max-tablet:py-1.25 max-tablet:text-[1.0625rem] max-tablet:tracking-[-0.0625rem] max-phone:mt-3 max-phone:px-2.25 max-phone:py-1.5 max-phone:text-[1.5rem]">
                    {hero.edition}
                  </span>
                </h1>
                <div className="mt-6.75 text-[1.3125rem] font-extrabold tracking-[-0.040625rem] max-laptop:text-[1.125rem] max-tablet:text-[1.0625rem] max-tablet:leading-[1.4] max-phone:mt-6.25 max-phone:text-[1.25rem]">
                  {hero.subtitle}
                </div>
                <p className="mt-3.75 max-w-112.5 text-[0.8125rem] leading-[1.9] text-[#515f75] max-tablet:text-[0.75rem] max-tablet:leading-[1.8] max-phone:max-w-110 max-phone:text-[0.75rem]">
                  {hero.paragraph}
                </p>
                <div className="mt-7 flex items-center gap-6.75 max-laptop:gap-4.5 max-tablet:mt-5.25 max-tablet:flex-wrap max-tablet:gap-3.5 max-phone:mt-6.25 max-phone:flex-nowrap max-phone:gap-5.5">
                  <a
                    className="inline-flex items-center justify-center gap-5 rounded-[0.4375rem] border-0 bg-yellow px-6.25 py-4.75 text-[0.75rem] leading-normal font-extrabold tracking-[0.025rem] text-navy [transition:transform_0.2s,box-shadow_0.2s,background_0.2s] hover:transform-[translateY(-0.1875rem)] hover:bg-[#ffe24e] hover:shadow-[0_0.4375rem_#101c491f] active:transform-[translateY(0.0625rem)] active:shadow-none max-laptop:px-4.5 max-laptop:py-4.25 max-phone:gap-4.25 max-phone:px-4.5 max-phone:py-4 max-phone:text-[0.625rem]"
                    href="#register"
                  >
                    {hero.primaryCta}{" "}
                    <ArrowUpRight size={20} aria-hidden="true" />
                  </a>
                  <a
                    className="flex items-center gap-2.25 border-b border-[#101c4940] py-1.25 text-[0.75rem] font-bold hover:text-blue max-phone:gap-2 max-phone:text-[0.625rem]"
                    href="#about"
                  >
                    {hero.secondaryCta}{" "}
                    <ArrowRight size={17} aria-hidden="true" />
                  </a>
                </div>
                <div className="mt-7.5 flex items-center gap-3.25 text-[0.625rem] leading-[1.7] text-[#536078] max-tablet:mt-5.5 max-tablet:text-[0.5625rem] max-phone:mt-6 max-phone:text-[0.5625rem]">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-[#dceefb] text-blue">
                    <Users size={19} aria-hidden="true" />
                  </span>
                  <span>
                    {hero.footnoteLine1}
                    <br />
                    <strong className="font-semibold text-navy">
                      {hero.footnoteLine2}
                    </strong>
                  </span>
                </div>
              </HeroCopyMotion>
            </div>
            <div className="relative mx-auto w-full max-w-112.5 px-3 pt-1.25 pb-3.75 max-laptop:max-w-92.5 max-tablet:p-2.5 max-phone:w-[calc(100%-1.625rem)] max-phone:max-w-85 max-phone:px-2.5 max-phone:pt-1.25 max-phone:pb-3.75">
              <div className="absolute inset-[5%_-8%] rounded-full border border-dashed border-[#1598e85c] transform-[rotate(-25deg)]" />
              <HeroSparkle />
              <HeroArtMotion>
                <div className="relative overflow-hidden rounded-md border-[0.625rem] border-white transform-[rotate(5deg)] shadow-[0_1rem_1.875rem_#17397727] max-tablet:border-[0.4375rem] max-phone:border-8">
                  <Image
                    src={hero.image.url}
                    alt={hero.image.alt}
                    width={hero.image.width}
                    height={hero.image.height}
                    sizes={HERO_IMAGE_SIZES}
                    priority
                    fetchPriority="high"
                    quality={85}
                    className="h-auto w-full"
                  />
                </div>
              </HeroArtMotion>
              <HeroAccentMotion>
                <div className="absolute bottom-4.5 -left-7.5 flex items-center gap-3 rounded-md border-2 border-navy bg-yellow px-4.75 py-3.75 text-[0.6875rem] leading-normal font-bold transform-[rotate(-7deg)] shadow-[0.25rem_0.25rem_0_var(--color-navy)] max-laptop:bottom-0 max-laptop:-left-2.5 max-tablet:bottom-0 max-tablet:-left-2.5 max-tablet:px-3.25 max-tablet:py-2.5 max-tablet:text-[0.5rem] max-phone:bottom-3.25 max-phone:-left-3 max-phone:px-3.75 max-phone:py-3 max-phone:text-[0.5625rem]">
                  <Sparkles size={20} aria-hidden="true" />
                  <span>
                    {hero.stickerLines[0]}
                    <br />
                    {hero.stickerLines[1]}
                    <br />
                    <b className="font-black">{hero.stickerLines[2]}</b>
                  </span>
                </div>
              </HeroAccentMotion>
              <span className="absolute right-5 -bottom-7.5 text-[0.5rem] font-bold tracking-[0.125rem] transform-[rotate(5deg)] max-tablet:text-[0.375rem] max-phone:right-0 max-phone:-bottom-4 max-phone:text-[0.4375rem]">
                {hero.artCaption}
              </span>
            </div>
          </div>
        </section>

        <TickerMotion items={content.ticker} />

        <AboutParallax
          heading={
            <AboutHeadingMotion
              eyebrow={about.eyebrow}
              line1={about.headingLines[0]}
              line2={about.headingLines[1]}
              paragraph={about.paragraph}
            />
          }
          features={about.features.map((feature, i) => {
            const Icon = featureIcons[feature.icon];
            return (
              <FeatureCardMotion
                key={i}
                index={i}
                className={featureCards[i % featureCards.length]}
                icon={
                  <Icon
                    size={28}
                    aria-hidden="true"
                    className="max-phone:h-6.25 max-phone:w-6.25"
                  />
                }
                number={feature.number}
              >
                <h3 className="text-[1.125rem] font-extrabold tracking-[-0.0375rem] max-laptop:text-[1rem] max-tablet:text-[1rem] max-tablet:leading-[1.3] max-phone:text-[1.125rem]">
                  {feature.title}
                </h3>
                <p className="mt-2.75 max-w-60 pb-4.75 text-[0.75rem] leading-[1.8] text-[#515d6b] max-tablet:text-[0.6875rem] max-phone:mt-2.25 max-phone:max-w-[90%] max-phone:pb-1.5 max-phone:text-[0.75rem]">
                  {feature.description}
                </p>
                <ArrowUpRight
                  size={23}
                  className="absolute right-5.75 bottom-5.25 max-phone:right-4.5 max-phone:bottom-4.25"
                  aria-hidden="true"
                />
              </FeatureCardMotion>
            );
          })}
        />
        {/**
         * Todo: check back on others that are in the same dilemma
         * Since we've given the user the ability to add or delete from these, it's possible to have nothing;;;
         */}
        {gallery.posters.length > 0 ? (
          <section
            className="bg-[#f3f5f7] py-18.75 max-tablet:py-15 max-phone:py-12.5"
            id="gallery"
          >
            <div className="mx-auto w-[min(73.75rem,100%-6rem)] max-laptop:w-[calc(100%-4rem)] max-tablet:w-[calc(100%-2.75rem)] max-phone:w-[calc(100%-2.5rem)]">
              <GalleryTitleMotion
                eyebrow={gallery.eyebrow}
                line1={gallery.headingLines[0]}
                line2={gallery.headingLines[1]}
                para1={gallery.paragraphLine1}
                para2={gallery.paragraphLine2}
              />
              <PosterGrid posters={gallery.posters} />
              <p className="mt-5.75 flex items-center justify-center gap-1.25 text-[0.625rem] text-muted max-phone:mt-2.5 max-phone:text-[0.5625rem]">
                {gallery.note} <ArrowUpRight size={13} aria-hidden="true" />
              </p>
            </div>
          </section>
        ) : null}

        <RegistrationParallax
          intro={
            <div className="pt-3.25 max-phone:pt-0">
              <span className="flex items-center gap-2.25 text-[0.5625rem] font-extrabold tracking-[0.090625rem] text-[#0869ad] max-tablet:text-[0.5rem] max-tablet:tracking-[0.05625rem] max-phone:text-[0.48125rem] max-phone:tracking-[0.0625rem]">
                {registration.eyebrow}
              </span>
              <h2 className="mt-5 font-heading text-[4.25rem] leading-[0.99] font-extrabold tracking-[-0.0625rem] max-laptop:text-[3.75rem] max-tablet:text-[3.0625rem] max-phone:text-[3.875rem]">
                <LineMaskHeading
                  value={registration.heading}
                  className="relative isolate text-blue after:absolute after:-right-1 after:bottom-1.25 after:-left-0.5 after:-z-1 after:h-2.75 after:bg-yellow after:transform-[rotate(-3deg)] after:content-[''] max-phone:ml-2.25"
                />
              </h2>
              <p className="mt-5.5 max-w-85 text-[0.8125rem] leading-[1.9] text-[#62687b] max-tablet:text-[0.75rem] max-phone:mt-5 max-phone:max-w-none max-phone:text-[0.75rem] max-phone:leading-[1.9]">
                {registration.paragraph}
              </p>
              <div className="mt-8 grid gap-6.25 max-phone:mt-6.25 max-phone:gap-4.25">
                {registration.steps.map((step, i) => (
                  <Reveal
                    key={i}
                    delay={i * 0.12}
                    y={18}
                    className="flex items-center gap-3.75 max-tablet:gap-2.5 max-phone:gap-3.25"
                  >
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-admin-blue-soft text-[0.6875rem] font-bold text-[#0869ad] max-tablet:shrink-0">
                      {step.number}
                    </span>
                    <p className="text-[0.6875rem] leading-[1.8] text-[#62687b] max-tablet:text-[0.625rem] max-phone:text-[0.625rem]">
                      <b className="text-[0.75rem] font-bold text-navy max-tablet:text-[0.6875rem] max-phone:text-[0.75rem]">
                        {step.title}
                      </b>
                      <br />
                      {step.text}
                    </p>
                  </Reveal>
                ))}
              </div>
              <Reveal y={16} delay={0.3}>
                <div className="mt-8.75 flex max-w-85 items-start gap-3 border-t border-[#e0e4e8] pt-6 text-[#07857d] max-phone:mt-6 max-phone:max-w-none max-phone:pt-4.5">
                  <ShieldCheck
                    size={23}
                    aria-hidden="true"
                    className="shrink-0"
                  />
                  <p className="text-[0.6875rem] leading-[1.8] text-[#62687b]">
                    {registration.privacyText}
                  </p>
                </div>
              </Reveal>
              <DoodleMotion
                line1={registration.doodleLine1}
                line2={registration.doodleLine2}
              />
            </div>
          }
          form={<RegistrationForm content={content} />}
        />

        <ClosingMotion content={closing} />
      </main>

      <FooterMotion content={footer} />
    </>
  );
}
