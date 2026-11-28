import type { ReactNode } from "react";
import Reveal from "./Reveal";

export default function SectionHeading({ title, children, id }: { title: string; children?: ReactNode; id?: string }) {
  return (
    <Reveal className="max-w-2xl">
      <h2 id={id} className="font-display text-3xl leading-[1.1] font-medium tracking-tight sm:text-[2.6rem]">
        {title}
      </h2>
      {children && <p className="mt-5 text-lg text-mist">{children}</p>}
    </Reveal>
  );
}
