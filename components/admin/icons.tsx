import type { SVGProps } from "react";

/* Minimal 20px stroke icons for the admin sidebar and actions. */
const paths = {
  overview: "M3.5 10.5 10 4l6.5 6.5M5.5 9v7h3.5v-4h2v4h3.5V9",
  leads: "M3.5 5.5h13v9h-13zM3.5 6l6.5 5 6.5-5",
  work: "M3.5 6.5h13v9h-13zM7.5 6.5v-2h5v2",
  services: "M4 5h12M4 10h12M4 15h8",
  site: "M10 3.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM3.5 10h13M10 3.5c2 2 2 11 0 13M10 3.5c-2 2-2 11 0 13",
  media: "M3.5 4.5h13v11h-13zM3.5 13l4-4 3 3 2-2 4 4M12.5 8a1 1 0 1 0 0-.01",
  team: "M7.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM2.5 16c0-2.8 2.2-4.5 5-4.5s5 1.7 5 4.5M13 4.2a2.5 2.5 0 0 1 0 4.6M14.5 11.7c1.8.4 3 1.9 3 4.3",
  menu: "M3.5 6h13M3.5 10h13M3.5 14h13",
  close: "M5 5l10 10M15 5 5 15",
  plus: "M10 4v12M4 10h12",
  external: "M8 4.5H4.5v11h11V12M11 4.5h4.5V9M15.5 4.5 9 11",
  drag: "M7.5 5h.01M12.5 5h.01M7.5 10h.01M12.5 10h.01M7.5 15h.01M12.5 15h.01",
  arrowLeft: "M15.5 10h-11M9 4.5 3.5 10 9 15.5",
  logout: "M8 4.5H4.5v11H8M12 6.5 15.5 10 12 13.5M15.5 10H7.5",
  trash: "M4.5 6h11M8 6V4.5h4V6M6 6l.7 9.5h6.6L14 6",
  upload: "M10 13V4M6 7.5 10 3.5l4 4M4 13.5v2h12v-2",
  copy: "M7 7h8.5v8.5H7zM4.5 12.5V4.5h8",
  check: "M4.5 10.5 8 14l7.5-8",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d={paths[name]} />
    </svg>
  );
}
