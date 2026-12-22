"use client";

import { Fragment } from "react";
import { ArrowRight, ArrowUpRight, Sparkles, Users } from "lucide-react";
import type { SiteContent } from "@/content/schema";
import { EditableImage, EditableText } from "./editable";

export function Hero({ content }: { content: SiteContent }) {
  const { hero } = content;

  return (
    <section className="hero" id="home">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="live-dot" />
            <EditableText fieldKey="hero.eyebrow" value={hero.eyebrow} />
          </div>
          <h1>
            <EditableText fieldKey="hero.headingLines.0" value={hero.headingLines[0]} />
            <br />
            <EditableText
              fieldKey="hero.headingLines.1"
              value={hero.headingLines[1]}
              className="young"
            />
            <br />
            <span className="fervent">
              <EditableText fieldKey="hero.headingLines.2" value={hero.headingLines[2]} />
              <span className="version">
                <EditableText fieldKey="hero.edition" value={hero.edition} />
              </span>
            </span>
          </h1>
          <div className="hero-subtitle">
            <EditableText fieldKey="hero.subtitle" value={hero.subtitle} />
          </div>
          <p>
            <EditableText fieldKey="hero.paragraph" value={hero.paragraph} multiline />
          </p>
          <div className="hero-actions">
            <a className="button" href="#register">
              <EditableText fieldKey="hero.primaryCta" value={hero.primaryCta} />
              <ArrowUpRight size={20} aria-hidden="true" />
            </a>
            <a className="text-link" href="#about">
              <EditableText fieldKey="hero.secondaryCta" value={hero.secondaryCta} />
              <ArrowRight size={17} aria-hidden="true" />
            </a>
          </div>
          <div className="hero-footnote">
            <span className="mini-icon">
              <Users size={19} aria-hidden="true" />
            </span>
            <span>
              <EditableText fieldKey="hero.footnoteLine1" value={hero.footnoteLine1} />
              <br />
              <strong>
                <EditableText fieldKey="hero.footnoteLine2" value={hero.footnoteLine2} />
              </strong>
            </span>
          </div>
        </div>
        <div className="hero-art">
          <div className="orbit" />
          <Sparkles className="lucide-stars spark spark-one" aria-hidden="true" />
          <div className="photo-frame">
            <EditableImage fieldKey="hero.image" image={hero.image} />
          </div>
          <div className="art-sticker">
            <Sparkles size={20} className="lucide-stars" aria-hidden="true" />
            <span>
              <EditableText fieldKey="hero.stickerLines.0" value={hero.stickerLines[0]} />
              <br />
              <EditableText fieldKey="hero.stickerLines.1" value={hero.stickerLines[1]} />
              <br />
              <b>
                <EditableText fieldKey="hero.stickerLines.2" value={hero.stickerLines[2]} />
              </b>
            </span>
          </div>
          <span className="art-caption">
            <EditableText fieldKey="hero.artCaption" value={hero.artCaption} />
          </span>
        </div>
      </div>
    </section>
  );
}

export function Ticker({ items }: { items: string[] }) {
  return (
    <div className="ticker" aria-hidden="true">
      {items.map((item, i) => (
        <Fragment key={i}>
          <span>{item}</span>
          <Sparkles className="lucide-stars" width={18} height={18} />
        </Fragment>
      ))}
    </div>
  );
}
