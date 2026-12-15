"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { closeIntroGate, openIntroGate } from "@/lib/intro";
import { QTail } from "@/components/ui/QTail";
import { scrollToTop } from "./SmoothScroll";

type TransitionApi = { navigate: (href: string) => void };
const TransitionContext = createContext<TransitionApi | null>(null);

const LABELS: Record<string, string> = {
  "/": "Home",
  "/work": "Work",
  "/services": "Services",
  "/about": "About",
  "/contact": "Contact",
};

function labelFor(href: string) {
  const path = href.split(/[?#]/)[0];
  if (LABELS[path]) return LABELS[path];
  if (path.startsWith("/work/")) return "Case study";
  return "SlaviQ";
}

function prefersReduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Owns the page-transition curtain. A lime panel rises over the page,
 * the Q tail draws across it, the route changes underneath, then the panel
 * exits upward and entrance animations on the new page are released.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const tail = useRef<SVGSVGElement>(null);
  const covering = useRef(false);
  const [label, setLabel] = useState("");

  const navigate = useCallback(
    (href: string) => {
      if (covering.current) return;
      if (prefersReduced() || !panel.current) {
        router.push(href);
        return;
      }
      covering.current = true;
      closeIntroGate();
      setLabel(labelFor(href));
      const path = tail.current?.querySelector("path");
      gsap
        .timeline({ defaults: { ease: "slaviq.inOut" } })
        .set(panel.current, { yPercent: 100, visibility: "visible" })
        .set(path ?? [], { drawSVG: "0%" })
        .to(panel.current, { yPercent: 0, duration: 0.7 })
        .to(path ?? [], { drawSVG: "100%", duration: 0.6, ease: "slaviq.out" }, "-=0.25")
        .add(() => router.push(href), "-=0.35");
    },
    [router],
  );

  // The new route has committed: reset scroll, re-measure, lift the curtain.
  useEffect(() => {
    if (!covering.current) {
      ScrollTrigger.refresh();
      return;
    }
    scrollToTop();
    ScrollTrigger.refresh();
    const path = tail.current?.querySelector("path");
    const tl = gsap
      .timeline({ defaults: { ease: "slaviq.inOut" }, delay: 0.1 })
      .to(path ?? [], { drawSVG: "100% 100%", duration: 0.45, ease: "power2.in" })
      .to(panel.current, { yPercent: -100, duration: 0.8 }, "-=0.15")
      .add(openIntroGate, "-=0.55")
      .set(panel.current, { visibility: "hidden" })
      .add(() => {
        covering.current = false;
      });
    return () => {
      tl.progress(1);
    };
  }, [pathname]);

  return (
    <TransitionContext.Provider value={{ navigate }}>
      {children}
      <div
        ref={panel}
        aria-hidden="true"
        className="invisible fixed inset-0 z-[70] flex flex-col items-center justify-center gap-8 bg-signal text-ink"
      >
        <QTail ref={tail} strokeWidth={10} className="w-[min(60vw,520px)]" />
        <span className="display text-big">{label}</span>
      </div>
    </TransitionContext.Provider>
  );
}

export function useTransitionNavigate() {
  return useContext(TransitionContext)?.navigate;
}

type TransitionLinkProps = ComponentProps<typeof Link> & { href: string };

/** A next/link that plays the curtain before navigating. */
export function TransitionLink({ href, onClick, children, ...rest }: TransitionLinkProps) {
  const navigate = useTransitionNavigate();
  const pathname = usePathname();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || !navigate) return;
    const isModified = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
    const isInternal = href.startsWith("/") && !href.startsWith("//");
    const target = href.split("#")[0];
    if (isModified || !isInternal || target === pathname || rest.target === "_blank") return;
    e.preventDefault();
    navigate(href);
  };

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
