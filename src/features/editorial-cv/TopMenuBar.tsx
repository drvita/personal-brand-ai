"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";

interface TopMenuBarProps {
  shortMark: string;
  availability: string;
  cvUrl: string;
  cvFileName: string;
}

const NAV_LINKS = [
  { href: "#proof-of-work", label: "Proof of Work" },
  { href: "#capabilities", label: "Capabilities" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

export function TopMenuBar({
  shortMark,
  availability,
  cvUrl,
  cvFileName,
}: TopMenuBarProps) {
  const [open, setOpen] = useState(false);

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
          <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#D2D2D7] bg-white px-2.5 py-0.5 font-mono-tech text-[10px] font-medium text-[#6E6E73] whitespace-nowrap">
            <span className="h-1.5 w-1.5 rounded-full bg-[#28C840]" />
            {availability}
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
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
          <a
            href={cvUrl}
            download={cvFileName}
            className="rounded-full border border-[#D2D2D7] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] hover:bg-[#FAFAFC] transition-colors"
          >
            CV PDF
          </a>
          <a
            href="#contact"
            className="rounded-full bg-[#0071E3] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#0062C4] transition-colors"
          >
            Contact
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-lg border border-[#D2D2D7] bg-white text-[#1D1D1F]"
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open ? (
        <div className="md:hidden border-t border-[#D2D2D7] bg-[#FFFFFF] px-5 py-4 space-y-3">
          {NAV_LINKS.map((link) => (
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
              Download CV
            </a>
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="flex-1 text-center rounded-full bg-[#0071E3] px-4 py-2 text-xs font-medium text-white"
            >
              Contact
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
