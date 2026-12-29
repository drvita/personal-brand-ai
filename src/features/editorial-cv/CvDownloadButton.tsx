import { Download } from "lucide-react";

interface CvDownloadButtonProps {
  href: string;
  fileName: string;
  variant?: "primary" | "secondary";
  label?: string;
}

export function CvDownloadButton({
  href,
  fileName,
  variant = "secondary",
  label = "Download CV (PDF)",
}: CvDownloadButtonProps) {
  const styles =
    variant === "primary"
      ? "bg-[#0071E3] text-white border-[#0071E3] hover:bg-[#0062C4]"
      : "bg-white text-[#1D1D1F] border-[#D2D2D7] hover:bg-[#FAFAFC] hover:border-[#B8B8C2]";

  return (
    <a
      href={href}
      download={fileName}
      className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors ${styles}`}
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}
