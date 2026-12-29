import Image from "next/image";

interface ProfileAvatarProps {
  src: string;
  alt: string;
  size?: "md" | "lg";
  showAvailabilityDot?: boolean;
}

export function ProfileAvatar({
  src,
  alt,
  size = "lg",
  showAvailabilityDot = true,
}: ProfileAvatarProps) {
  const dimensions = size === "lg" ? "h-20 w-20" : "h-14 w-14";
  const px = size === "lg" ? 80 : 56;

  return (
    <div className={`relative shrink-0 ${dimensions}`}>
      <div className="h-full w-full overflow-hidden rounded-2xl border border-[#D2D2D7] bg-white shadow-sm">
        <Image
          src={src}
          alt={alt}
          width={px}
          height={px}
          priority
          className="h-full w-full object-cover object-top"
        />
      </div>
      {showAvailabilityDot ? (
        <span
          className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#F5F5F7] bg-[#28C840]"
          title="Available for opportunities"
          aria-label="Available"
        />
      ) : null}
    </div>
  );
}
