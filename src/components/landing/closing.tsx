"use client";

import { ArrowUpRight } from "lucide-react";
import type { SiteContent } from "@/content/schema";
import { EditableText } from "./editable";

export function Closing({ content }: { content: SiteContent }) {
  const { closing } = content;
  return (
    <section className="closing">
      <div className="container">
        <span>
          <EditableText fieldKey="closing.eyebrow" value={closing.eyebrow} />
        </span>
        <h2>
          <EditableText fieldKey="closing.headingLine1" value={closing.headingLine1} />
          <br />
          <EditableText fieldKey="closing.headingLine2" value={closing.headingLine2} />{" "}
          <em>
            <EditableText fieldKey="closing.emphasis" value={closing.emphasis} />
          </em>
        </h2>
        <a className="button" href="#register">
          <EditableText fieldKey="closing.ctaLabel" value={closing.ctaLabel} />
          <ArrowUpRight size={19} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

export function Footer({ content }: { content: SiteContent }) {
  const { footer } = content;
  return (
    <footer className="container footer">
      <a href="#home" className="brand">
        <EditableText fieldKey="footer.brandMain" value={footer.brandMain} />
        <span className="edition">
          <EditableText fieldKey="footer.brandEdition" value={footer.brandEdition} />
        </span>
      </a>
      <p>
        <EditableText fieldKey="footer.line1" value={footer.line1} />
        <br />
        <span>
          <EditableText fieldKey="footer.line2" value={footer.line2} />
        </span>
      </p>
      <a href="#home">
        <EditableText fieldKey="footer.backToTopLabel" value={footer.backToTopLabel} />
      </a>
    </footer>
  );
}
