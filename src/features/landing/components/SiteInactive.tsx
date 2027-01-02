import { Sparkles } from "lucide-react";

const container =
  "mx-auto w-[min(73.75rem,100%-6rem)] max-laptop:w-[calc(100%-4rem)] max-tablet:w-[calc(100%-2.75rem)] max-phone:w-[calc(100%-2.5rem)]";
const brand =
  "relative inline-block pb-3.5 text-[2.625rem] leading-none font-black tracking-[-0.1875rem] max-tablet:text-[2.25rem] max-phone:text-[2.1875rem]";
const edition =
  "ml-1.75 inline-block rounded-sm bg-yellow px-1.5 py-1 align-middle text-[0.9375rem] tracking-[-0.03125rem] transform-[rotate(-9deg)]";
const brandCaption =
  "absolute bottom-0 left-px text-[0.4375rem] tracking-[0.0625rem] whitespace-nowrap max-phone:text-[0.375rem]";
const decorate =
  "relative isolate inline-block after:absolute after:right-[-0.06em] after:bottom-[0.04em] after:left-[-0.06em] after:-z-1 after:h-[0.22em] after:bg-yellow after:transform-[rotate(-2deg)] after:content-['']";

export function SiteInactive() {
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
          className={`${container} relative flex h-22.75 items-center justify-between max-tablet:h-19 max-phone:h-18.25`}
          aria-label="Main navigation"
        >
          <a href="#main" className={brand} aria-label="FYF home">
            FYF
            <span className={edition}>4.0</span>
            <span className={brandCaption}>FRESH, YOUNG &amp; FERVENT</span>
          </a>
        </nav>
      </header>

      <main id="main">
        <section className="relative grid min-h-[calc(100svh-12.25rem)] place-items-center overflow-hidden bg-(--background,#fffef9) py-18">
          <div
            className="pointer-events-none absolute h-[min(47.5rem,95vw)] w-[min(47.5rem,95vw)] rounded-full bg-[radial-gradient(circle,rgba(255,217,40,0.22),transparent_65%)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute h-[min(35rem,80vw)] w-[min(35rem,80vw)] rounded-full border border-[#101c4914] shadow-[0_0_0_3.75rem_#1598e808,0_0_0_8.125rem_#08a99f05]"
            aria-hidden="true"
          />
          <Sparkles
            className="pointer-events-none absolute top-[18%] right-[20%] h-8 w-8 text-blue opacity-65 transform-[rotate(12deg)]"
            aria-hidden="true"
          />
          <Sparkles
            className="pointer-events-none absolute bottom-[22%] left-[18%] h-5 w-5 text-teal opacity-65"
            aria-hidden="true"
          />

          <div
            className={`${container} relative z-1 grid max-w-170 items-center justify-items-center gap-5.5 text-center`}
          >
            <div className="inline-flex items-center gap-2.5 text-[0.5625rem] font-extrabold tracking-[0.090625rem] max-tablet:text-[0.5rem] max-tablet:tracking-[0.05625rem] max-phone:text-[0.48125rem] max-phone:tracking-[0.0625rem]">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#ff0000] shadow-[0_0_0_0.25rem_#08a99f14]"
                aria-hidden="true"
              />
              CURRENTLY INACTIVE
            </div>
            <h1 className="m-0 font-heading text-[clamp(2.875rem,7vw,5.25rem)] leading-[0.98] font-extrabold tracking-[-0.02em] text-navy uppercase">
              The Trybe&apos;s taking a{" "}
              <span className={decorate}>breather.</span>
            </h1>
            <p className="m-0 max-w-[52ch] text-[clamp(0.9375rem,1.8vw,1.125rem)] leading-[1.65] text-muted">
              This page isn&apos;t active right now — the current season may
              have wrapped up, or we&apos;re cooking up the next one. Please
              check back soon. Thank you for stopping by.
            </p>
            <span className="inline-flex items-center gap-2 bg-admin-blue-soft px-4.5 py-2.25 text-[0.75rem] font-extrabold tracking-wider text-navy uppercase">
              Check back soon
            </span>
          </div>
        </section>
      </main>

      <footer
        className={`${container} flex items-center justify-between gap-6.25 py-8.25 max-phone:flex-wrap max-phone:gap-5 max-phone:py-7`}
      >
        <a
          href="#main"
          className="relative inline-block text-[2.0625rem] leading-none font-black tracking-[-0.1875rem] max-phone:text-[1.875rem]"
        >
          FYF
          <span className="ml-1.75 inline-block rounded-sm bg-yellow px-1.5 py-1 align-middle text-[0.75rem] tracking-[-0.03125rem] transform-[rotate(-9deg)] max-phone:ml-1 max-phone:text-[0.625rem]">
            4.0
          </span>
        </a>
        <p className="mr-auto ml-3.75 text-[0.625rem] leading-[1.9] text-[#535e75] max-tablet:ml-0 max-phone:m-0 max-phone:text-[0.5625rem]">
          The FYF Trybe
          <br />
          <span className="text-muted">Fresh, Young &amp; Fervent.</span>
        </p>
        <a
          className="text-[0.625rem] font-semibold max-phone:ml-auto max-phone:text-[0.5625rem]"
          href="#main"
        >
          Back to top ↑
        </a>
      </footer>
    </>
  );
}
