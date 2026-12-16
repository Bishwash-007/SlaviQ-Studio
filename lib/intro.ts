"use client";

/**
 * A tiny gate that entrance animations wait on. It is closed while the
 * first-visit preloader covers the screen, and opened the moment the page
 * underneath becomes visible.
 */
type Listener = () => void;

let open = false;
const listeners = new Set<Listener>();

export function openIntroGate() {
  open = true;
  listeners.forEach((fn) => fn());
  listeners.clear();
}

/** Runs `fn` once the gate is open. Returns an unsubscribe function. */
export function onIntroGateOpen(fn: Listener): () => void {
  if (open) {
    fn();
    return () => {};
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}
