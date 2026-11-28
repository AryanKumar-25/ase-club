import type { ReactNode } from "react";

export default function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="relative mx-auto max-w-7xl px-5 pt-36 pb-14 sm:px-8 sm:pt-44">
      <div className="grid-floor pointer-events-none absolute inset-0 -z-10" aria-hidden />
      <h1 className="font-display slash-text max-w-4xl text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">{title}</h1>
      {children && <div className="mt-6 max-w-2xl text-lg text-mist">{children}</div>}
    </header>
  );
}
