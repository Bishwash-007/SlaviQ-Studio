"use client";

/**
 * A tiny gate that entrance animations wait on. It is closed while the
 * preloader or a page-transition curtain covers the screen, and opened the
 * moment the page underneath becomes visible.
 */
type Listener = () => void;

let open = false;
const listeners = new Set<Listener>();

export function openIntroGate() {
  open = true;
  listeners.forEach((fn) => fn());
  listeners.clear();
}

export function closeIntroGate() {
  open = false;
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
