import { TransitionLink } from "@/components/motion/Transition";
import { QTail } from "@/components/ui/QTail";

export default function NotFound() {
  return (
    <section className="flex min-h-svh flex-col justify-center px-gutter pt-24">
      <p className="eyebrow mb-6 text-mute">Error 404</p>
      <h1 className="display text-mega">Lost?</h1>
      <QTail strokeWidth={6} className="mt-2 w-[min(60vw,480px)] text-signal" />
      <p className="mt-10 max-w-md text-lead text-bone/80">
        This page doesn&apos;t exist, but your growth plan could. Let&apos;s get you back on track.
      </p>
      <TransitionLink href="/" className="mt-10 w-fit rounded-full bg-signal px-7 py-4 font-medium text-ink">
        Back to home
      </TransitionLink>
    </section>
  );
}
