import type { PrincipleItem, TrackRecordItem } from "@/domain/entities/profile";

interface TrackRecordSectionProps {
  trackRecord: readonly TrackRecordItem[];
  principles: readonly PrincipleItem[];
}

export function TrackRecordSection({
  trackRecord,
  principles,
}: TrackRecordSectionProps) {
  return (
    <section id="experience" className="mx-auto max-w-6xl px-5 py-14 space-y-10">
      <div>
        <p className="font-mono-tech text-[11px] font-medium uppercase tracking-wider text-[#0071E3]">
          SYS.04 — TRACK RECORD &amp; PRINCIPLES
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#1D1D1F] sm:text-3xl">
          Engineering Rigor Backed by 20+ Years
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {trackRecord.map((item) => (
          <div key={item.label} className="osx-window rounded-[14px] p-5">
            <p className="font-mono-tech text-[10px] font-medium uppercase tracking-wider text-[#6E6E73]">
              {item.label}
            </p>
            <p className="mt-1.5 text-lg font-bold text-[#1D1D1F]">
              {item.value}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6E6E73]">
              {item.detail}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {principles.map((p) => (
          <div
            key={p.index}
            className="rounded-[14px] border border-[#D2D2D7] bg-[#FAFAFC] p-5 space-y-1.5"
          >
            <p className="font-mono-tech text-xs font-semibold text-[#0071E3]">
              {p.index} {"//"} {p.title}
            </p>
            <p className="text-sm leading-relaxed text-[#424245]">
              {p.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
