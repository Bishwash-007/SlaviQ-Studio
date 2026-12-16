import Link from "next/link";
import { Icon } from "./icons";

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="mb-3 inline-flex items-center gap-1.5 text-[13px] text-mute hover:text-bone">
      <Icon name="arrowLeft" width={14} height={14} /> {children}
    </Link>
  );
}
