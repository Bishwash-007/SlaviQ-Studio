import Image from "next/image";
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

/** The SlaviQ wordmark (from docs/Unknown.jpg, keyed to transparent PNG). */
/** Size it with a height class plus w-auto, e.g. "h-6 w-auto". */
export function Wordmark({ className = "h-6 w-auto" }: { className?: string }) {
  return (
    <Image
      src="/brand/slaviq-wordmark.png"
      alt="SlaviQ Studio"
      width={1265}
      height={209}
      priority
      className={className}
    />
  );
}

/** Full lockup: SLAVIQ with the STUDIO line underneath. */
export function Logo({ className = "h-16 w-auto" }: { className?: string }) {
  return (
    <Image
      src="/brand/slaviq-logo.png"
      alt="SlaviQ Studio"
      width={1265}
      height={300}
      className={className}
    />
  );
}
