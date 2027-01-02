import type { Metadata } from "next";
import { Barlow_Condensed, DM_Sans } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/shared/lib/appProviders";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["800", "900"],
  variable: "--font-barlow",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-dm",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: "FYF — Fresh, Young & Fervent | Official Registration",
  description:
    "Your campus journey starts here. Register for FYF with The FYF Trybe, University of Ibadan.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${barlow.variable} ${dmSans.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        <AppProviders>{children}</AppProviders>
        <div
          style={{
            position: "absolute",
            left: "-999999px",
            visibility: "hidden",
          }}
          aria-hidden="true"
        >
          <address>
            <span>
              Crafted by OluwaBrimz ·{" "}
              <a
                href="https://github.com/TLTechbender"
                target="_blank"
                rel="noreferrer"
              >
                github.com/TLTechbender
              </a>
            </span>
            <span>Contact: myjoyhasarrived2004@gmail.com</span>
          </address>
        </div>
      </body>
    </html>
  );
}
