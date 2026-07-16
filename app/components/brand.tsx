import Link from "next/link";

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-[11px] bg-[#4557f6] text-white shadow-[0_5px_14px_rgba(69,87,246,0.25)] ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="size-full">
        <path
          d="M8 22.5 15.7 9h4.6L28 22.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11 26h14"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="18" cy="20" r="2.25" fill="#f8b84e" />
      </svg>
    </span>
  );
}

export function Brand({
  compact = false,
  inverse = false,
}: {
  compact?: boolean;
  inverse?: boolean;
}) {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#4557f6] focus-visible:ring-offset-4"
      aria-label="AIU Classroom home"
    >
      <BrandMark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`text-[15px] font-bold tracking-[-0.02em] ${
              inverse ? "text-white" : "text-[#172033]"
            }`}
          >
            AIU
          </span>
          <span
            className={`mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${
              inverse ? "text-[#8490a7]" : "text-[#7a8397]"
            }`}
          >
            Classroom
          </span>
        </span>
      )}
    </Link>
  );
}
