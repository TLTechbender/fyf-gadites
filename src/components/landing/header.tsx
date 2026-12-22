"use client";

import { useState } from "react";
import { ArrowUpRight, Menu } from "lucide-react";
import type { SiteContent } from "@/content/schema";
import { EditableText } from "./editable";

export function Header({ content }: { content: SiteContent }) {
  const [open, setOpen] = useState(false);
  const { nav } = content;

  return (
    <header className="header">
      <nav className="container nav" aria-label="Main navigation">
        <a href="#home" className="brand" aria-label={`${nav.brandMain} ${nav.brandEdition} home`} onClick={() => setOpen(false)}>
          <EditableText fieldKey="nav.brandMain" value={nav.brandMain} />
          <span className="edition">
            <EditableText fieldKey="nav.brandEdition" value={nav.brandEdition} />
          </span>
          <span className="brand-caption">
            <EditableText fieldKey="nav.brandCaption" value={nav.brandCaption} />
          </span>
        </a>
        <div className="desktop-links">
          {nav.links.map((link, i) => (
            <a key={link.href} href={link.href}>
              <EditableText fieldKey={`nav.links.${i}.label`} value={link.label} />
            </a>
          ))}
        </div>
        <a className="button small nav-cta" href="#register">
          <EditableText fieldKey="nav.ctaLabel" value={nav.ctaLabel} />
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
        <button
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={nav.menuLabel}
          onClick={() => setOpen((v) => !v)}
        >
          <Menu size={24} aria-hidden="true" />
        </button>
      </nav>
      {open && (
        <div id="mobile-nav" className="mobile-links">
          {nav.links.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
          <a className="button small" href="#register" onClick={() => setOpen(false)}>
            {nav.ctaLabel}
          </a>
        </div>
      )}
    </header>
  );
}
