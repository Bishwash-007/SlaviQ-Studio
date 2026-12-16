"use client";

/** Inline save feedback for forms (no toast library). */
export function FormStatus({ status }: { status: { kind: "saved" | "error"; text: string } | null }) {
  if (!status) return null;
  return (
    <p role={status.kind === "error" ? "alert" : "status"} className={status.kind === "error" ? "text-sm text-red-300" : "text-sm text-emerald-300"}>
      {status.text}
    </p>
  );
}
