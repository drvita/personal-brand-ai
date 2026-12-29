"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import type { SupportedLang } from "@/domain/entities/profile";

interface TopMenuBarProps {
  shortMark: string;
  availability: string;
  cvUrl: string;
  cvFileName: string;
  lang: SupportedLang;
  onChangeLang: (lang: SupportedLang) => void;
}

const LABELS = {
  en: {
    proof: "Proof of Work",
    capabilities: "Capabilities",
    experience: "Experience",
    contact: "Contact",
    cvShort: "CV PDF",
    cvLong: "Download CV",
  },
  es: {
    proof: "Proyectos",
    capabilities: "Capacidades",
    experience: "Trayectoria",
    contact: "Contacto",
    cvShort: "CV PDF",
    cvLong: "Descargar CV",
  },
} as const;

export function TopMenuBar({
  shortMark,
  availability,
  cvUrl,
  cvFileName,
  lang,
  onChangeLang,
}: TopMenuBarProps) {
  const [open, setOpen] = useState(false);
  const t = LABELS[lang];

  const navLinks = [
    { href: "#proof-of-work", label: t.proof },
    { href: "#capabilities", label: t.capabilities },
    { href: "#experience", label: t.experience },
    { href: "#contact", label: t.contact },
  ];

  const langSwitch = (
    <div
      className="inline-flex rounded-full border border-[#D2D2D7] bg-white p-0.5 font-mono-tech text-[10px]"
      role="group"
      aria-label="Language switcher"
    >
      {(["en", "es"] as const).map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChangeLang(opt)}
          className={`rounded-full px-2 py-0.5 font-semibold uppercase transition-colors cursor-pointer ${
            lang === opt
              ? "bg-[#0071E3] text-white"
              : "text-[#6E6E73] hover:text-[#1D1D1F]"
          }`}
          aria-pressed={lang === opt}
        >
          {opt}
        </button>
      ))}
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-[#D2D2D7]/80 bg-[#F5F5F7]/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5">
        <div className="flex items-center gap-4 min-w-0">
          <a
            href="#top"
            className="font-mono-tech text-xs font-semibold tracking-wider text-[#1D1D1F] whitespace-nowrap"
          >
            {shortMark}
          </a>
          <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-[#D2D2D7] bg-white px-2.5 py-0.5 font-mono-tech text-[10px] font-medium text-[#6E6E73] whitespace-nowrap">
            <span className="h-1.5 w-1.5 rounded-full bg-[#28C840]" />
            {availability}
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {langSwitch}
          <a
            href={cvUrl}
            download={cvFileName}
            className="rounded-full border border-[#D2D2D7] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] hover:bg-[#FAFAFC] transition-colors"
          >
            {t.cvShort}
          </a>
          <a
            href="#contact"
            className="rounded-full bg-[#0071E3] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#0062C4] transition-colors"
          >
            {t.contact}
          </a>
        </div>

        <div className="flex md:hidden items-center gap-2">
          {langSwitch}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D2D2D7] bg-white text-[#1D1D1F]"
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="md:hidden border-t border-[#D2D2D7] bg-[#FFFFFF] px-5 py-4 space-y-3">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block text-sm font-medium text-[#1D1D1F]"
            >
              {link.label}
            </a>
          ))}
          <div className="flex items-center gap-2 pt-2 border-t border-[#E5E5EA]">
            <a
              href={cvUrl}
              download={cvFileName}
              onClick={() => setOpen(false)}
              className="flex-1 text-center rounded-full border border-[#D2D2D7] bg-white px-4 py-2 text-xs font-medium text-[#1D1D1F]"
            >
              {t.cvLong}
            </a>
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="flex-1 text-center rounded-full bg-[#0071E3] px-4 py-2 text-xs font-medium text-white"
            >
              {t.contact}
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
