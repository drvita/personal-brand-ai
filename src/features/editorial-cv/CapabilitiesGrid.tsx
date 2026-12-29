import type { CapabilityItem } from "@/domain/entities/profile";

interface CapabilitiesGridProps {
  capabilities: readonly CapabilityItem[];
}

export function CapabilitiesGrid({ capabilities }: CapabilitiesGridProps) {
  return (
    <section id="capabilities" className="mx-auto max-w-6xl px-5 py-14">
      <div className="mb-8">
        <p className="font-mono-tech text-[11px] font-medium uppercase tracking-wider text-[#0071E3]">
          SYS.03 — CAPABILITIES
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#1D1D1F] sm:text-3xl">
          What I Architect &amp; Deliver
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {capabilities.map((cap) => (
          <div
            key={cap.index}
            className="osx-window rounded-[14px] p-5 space-y-2.5"
          >
            <span className="font-mono-tech text-xs font-semibold text-[#0071E3]">
              {cap.index} {"//"}
            </span>
            <h3 className="text-base font-semibold text-[#1D1D1F]">
              {cap.title}
            </h3>
            <p className="text-sm leading-relaxed text-[#6E6E73]">
              {cap.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
