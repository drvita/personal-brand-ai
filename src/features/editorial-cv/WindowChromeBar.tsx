import React from "react";

interface WindowChromeBarProps {
  title: string;
  rightSlot?: React.ReactNode;
}

export function WindowChromeBar({ title, rightSlot }: WindowChromeBarProps) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#E5E5EA] bg-[#FAFAFC] px-4 py-2.5 rounded-t-[13px]">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57] border border-[#E0443E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E] border border-[#D89E24]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840] border border-[#1AAB29]" />
        </div>
        <span className="font-mono-tech text-[11px] font-medium tracking-wide text-[#6E6E73] truncate">
          {title}
        </span>
      </div>
      {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
    </div>
  );
}
