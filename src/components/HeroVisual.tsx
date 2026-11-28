"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

const glyphs = [
  { t: "{ }", x: "8%", y: "14%", d: 0 },
  { t: "</>", x: "78%", y: "10%", d: 0.6 },
  { t: "=>", x: "84%", y: "70%", d: 1.2 },
  { t: "fn()", x: "4%", y: "76%", d: 1.8 },
  { t: "0x1F", x: "60%", y: "88%", d: 2.4 },
];

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** 3D object on capable desktops; a light CSS wireframe on phones, reduced motion or no WebGL. */
export default function HeroVisual() {
  const wrap = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [use3D, setUse3D] = useState(false);
  const [visible, setVisible] = useState(true);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.85]);

  useEffect(() => {
    setMounted(true);
    setUse3D(hasWebGL());
  }, []);

  const reduce = mounted && Boolean(prefersReduced);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <motion.div ref={wrap} style={reduce ? undefined : { y, scale }} className="relative aspect-square w-full max-w-[560px]">
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgb(255_176_0/0.28),transparent_65%)] blur-2xl" aria-hidden />
      {use3D ? (
        <HeroScene paused={!visible} calm={!!reduce} />
      ) : (
        <div className="absolute inset-0 grid place-items-center [perspective:900px]" aria-hidden>
          <div className="relative size-32 [--half:4rem] sm:size-48 sm:[--half:6rem] [transform-style:preserve-3d] motion-safe:animate-[spin3d_18s_linear_infinite]">
            {["rotateY(0deg)", "rotateY(90deg)", "rotateY(180deg)", "rotateY(-90deg)", "rotateX(90deg)", "rotateX(-90deg)"].map((r) => (
              <div
                key={r}
                className="absolute inset-0 border border-sun/60 bg-gold/5"
                style={{ transform: `${r} translateZ(var(--half))` }}
              />
            ))}
          </div>
        </div>
      )}
      {glyphs.map((g) => (
        <motion.span
          key={g.t}
          aria-hidden
          className="font-display pointer-events-none absolute text-sm text-mist/70 select-none"
          style={{ left: g.x, top: g.y }}
          animate={reduce ? undefined : { y: [0, -10, 0], opacity: [0.35, 0.8, 0.35] }}
          transition={{ duration: 6, repeat: Infinity, delay: g.d, ease: "easeInOut" }}
        >
          {g.t}
        </motion.span>
      ))}
    </motion.div>
  );
}
