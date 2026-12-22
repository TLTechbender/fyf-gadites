"use client";

import { ArrowUpRight, Compass, GraduationCap, Users } from "lucide-react";
import type { SiteContent } from "@/content/schema";
import { EditableImage, EditableText } from "./editable";
import { useEdit } from "./edit-context";

const featureIcons = {
  users: Users,
  compass: Compass,
  "graduation-cap": GraduationCap,
} as const;

const cardClasses = ["blue-card", "yellow-card", "teal-card"] as const;

export function About({ content }: { content: SiteContent }) {
  const { about } = content;
  return (
    <section className="section about container" id="about">
      <div className="about-heading">
        <div>
          <span className="eyebrow blue">
            <EditableText fieldKey="about.eyebrow" value={about.eyebrow} />
          </span>
          <h2>
            <EditableText fieldKey="about.headingLines.0" value={about.headingLines[0]} />
            <br />
            <span>
              <EditableText fieldKey="about.headingLines.1" value={about.headingLines[1]} />
            </span>
          </h2>
        </div>
        <p>
          <EditableText fieldKey="about.paragraph" value={about.paragraph} multiline />
        </p>
      </div>
      <div className="features">
        {about.features.map((feature, i) => {
          const Icon = featureIcons[feature.icon];
          return (
            <article className={`feature ${cardClasses[i % cardClasses.length]}`} key={i}>
              <div className="feature-top">
                <Icon size={28} aria-hidden="true" />
                <span>
                  <EditableText fieldKey={`about.features.${i}.number`} value={feature.number} />
                </span>
              </div>
              <h3>
                <EditableText fieldKey={`about.features.${i}.title`} value={feature.title} />
              </h3>
              <p>
                <EditableText
                  fieldKey={`about.features.${i}.description`}
                  value={feature.description}
                  multiline
                />
              </p>
              <ArrowUpRight size={23} className="feature-arrow" aria-hidden="true" />
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function Gallery({ content }: { content: SiteContent }) {
  const { gallery } = content;
  const { editMode } = useEdit();

  return (
    <section className="gallery-section" id="gallery">
      <div className="container">
        <div className="section-title">
          <div>
            <span className="eyebrow blue">
              <EditableText fieldKey="gallery.eyebrow" value={gallery.eyebrow} />
            </span>
            <h2>
              <EditableText fieldKey="gallery.headingLines.0" value={gallery.headingLines[0]} />
              <br />
              <EditableText fieldKey="gallery.headingLines.1" value={gallery.headingLines[1]} />
            </h2>
          </div>
          <p>
            <EditableText fieldKey="gallery.paragraphLine1" value={gallery.paragraphLine1} />
            <br />
            <EditableText fieldKey="gallery.paragraphLine2" value={gallery.paragraphLine2} />
          </p>
        </div>
        <div className="gallery">
          {gallery.flyers.map((flyer, i) => (
            <a
              key={i}
              className="flyer"
              href={flyer.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`${flyer.caption} Open full flyer in a new tab`}
              onClick={(e) => {
                if (editMode) e.preventDefault();
              }}
            >
              <EditableImage fieldKey={`gallery.flyers.${i}.image`} image={flyer.image} />
              <div>
                <EditableText fieldKey={`gallery.flyers.${i}.caption`} value={flyer.caption} />
                <ArrowUpRight size={19} aria-hidden="true" />
              </div>
            </a>
          ))}
        </div>
        <p className="gallery-note">
          <EditableText fieldKey="gallery.note" value={gallery.note} />
          <ArrowUpRight size={13} aria-hidden="true" />
        </p>
      </div>
    </section>
  );
}
