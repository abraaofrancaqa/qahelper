import type { ReactNode } from "react";

export type TomBadge = "ok" | "danger" | "teal" | "violet" | "primary" | "neutral";

const TONS: Record<TomBadge, string> = {
  ok: "border-ok/30 bg-ok/15 text-ok",
  danger: "border-danger/30 bg-danger/15 text-rose-300",
  teal: "border-teal/30 bg-teal/15 text-teal",
  violet: "border-violet/30 bg-violet/15 text-violet-300",
  primary: "border-primary/30 bg-primary/15 text-blue-300",
  neutral: "border-line bg-white/5 text-neutral-300",
};

export function Badge({ tom = "neutral", children }: { tom?: TomBadge; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${TONS[tom]}`}>
      {children}
    </span>
  );
}
