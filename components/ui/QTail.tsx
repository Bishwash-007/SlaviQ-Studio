import type { SVGProps } from "react";

/** The tail of the Q in "SlaviQ": the brand's one recurring stroke. */
export const Q_TAIL_PATH = "M6 10 C 46 6, 78 54, 128 52 S 190 30, 214 12";

export function QTail({
  strokeWidth = 6,
  ...props
}: SVGProps<SVGSVGElement> & { strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 220 62" fill="none" aria-hidden="true" {...props}>
      <path
        d={Q_TAIL_PATH}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Wordmark: type set in the display face, with the Q's tail exaggerated. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`display inline-flex items-baseline ${className}`} aria-label="SlaviQ Studio">
      <span aria-hidden="true">SlaviQ</span>
      <span aria-hidden="true" className="ml-[0.06em] inline-block h-[0.32em] w-[0.32em] rounded-full bg-signal" />
    </span>
  );
}
