"use client";

import { useEffect, useRef } from "react";

type P = { x: number; y: number; vx: number; vy: number; r: number; hue: number };

/**
 * Full-viewport particle network that reacts to the pointer:
 * particles drift, are gently pulled toward the cursor, link to near neighbours,
 * and a soft light trail follows the cursor. Sits behind everything with
 * pointer-events: none so it never blocks clicks or text selection.
 */
export default function ParticleField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    let w = 0, h = 0, raf = 0, running = true;
    let particles: P[] = [];
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false, strength: 0 };
    const trail: { x: number; y: number; life: number }[] = [];
    const LINK = coarse ? 95 : 125;
    const PULL = coarse ? 120 : 170;

    const palette = [48, 42, 52]; // yellow to amber hues

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = Math.floor(w * dpr);
      canvas!.height = Math.floor(h * dpr);
      canvas!.style.width = w + "px";
      canvas!.style.height = h + "px";
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(coarse ? 42 : 110, (w * h) / (coarse ? 14000 : 13000)));
      particles = Array.from({ length: target }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.4 + 0.5,
        hue: palette[Math.floor(Math.random() * palette.length)],
      }));
    }

    function onMove(e: PointerEvent) {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      if (!pointer.active) { pointer.x = e.clientX; pointer.y = e.clientY; }
      pointer.active = true;
      root.style.setProperty("--mx", `${(e.clientX / w) * 100}%`);
      root.style.setProperty("--my", `${(e.clientY / h) * 100}%`);
    }
    function onLeave() { pointer.active = false; }

    function frame() {
      if (!running) return;
      ctx!.clearRect(0, 0, w, h);

      // ease pointer + its influence so leaving fades out smoothly
      pointer.x += (pointer.tx - pointer.x) * 0.18;
      pointer.y += (pointer.ty - pointer.y) * 0.18;
      pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * 0.05;

      if (pointer.active && !coarse) {
        trail.push({ x: pointer.x, y: pointer.y, life: 1 });
        if (trail.length > 22) trail.shift();
      }
      for (const t of trail) t.life -= 0.045;
      while (trail.length && trail[0].life <= 0) trail.shift();

      for (const p of particles) {
        const dx = pointer.x - p.x, dy = pointer.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < PULL && pointer.strength > 0.01) {
          const f = (1 - dist / PULL) * 0.035 * pointer.strength;
          // gravitational pull with a slight orbit so particles swirl instead of clumping
          p.vx += (dx / (dist || 1)) * f - (dy / (dist || 1)) * f * 0.6;
          p.vy += (dy / (dist || 1)) * f + (dx / (dist || 1)) * f * 0.6;
          if (dist < 26) { p.vx -= dx * 0.004; p.vy -= dy * 0.004; }
        }
        p.vx *= 0.975; p.vy *= 0.975;
        const drift = reduce ? 0.003 : 0.012;
        p.vx += (Math.random() - 0.5) * drift;
        p.vy += (Math.random() - 0.5) * drift;
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;
      }

      // links
      ctx!.lineWidth = 0.6;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            const near = Math.hypot(pointer.x - a.x, pointer.y - a.y) < PULL ? pointer.strength : 0;
            const alpha = (1 - Math.sqrt(d2) / LINK) * (0.14 + near * 0.3);
            ctx!.strokeStyle = `hsla(${a.hue}, 100%, 60%, ${alpha})`;
            ctx!.beginPath(); ctx!.moveTo(a.x, a.y); ctx!.lineTo(b.x, b.y); ctx!.stroke();
          }
        }
      }

      // particles
      for (const p of particles) {
        const near = Math.max(0, 1 - Math.hypot(pointer.x - p.x, pointer.y - p.y) / PULL) * pointer.strength;
        ctx!.fillStyle = `hsla(${p.hue}, 100%, ${55 + near * 20}%, ${0.4 + near * 0.55})`;
        ctx!.beginPath(); ctx!.arc(p.x, p.y, p.r + near * 1.2, 0, Math.PI * 2); ctx!.fill();
      }

      // light trail
      if (trail.length > 1) {
        ctx!.lineCap = "round";
        for (let i = 1; i < trail.length; i++) {
          const t0 = trail[i - 1], t1 = trail[i];
          ctx!.strokeStyle = `rgba(255, 210, 40, ${t1.life * 0.45})`;
          ctx!.lineWidth = t1.life * 3;
          ctx!.beginPath(); ctx!.moveTo(t0.x, t0.y); ctx!.lineTo(t1.x, t1.y); ctx!.stroke();
        }
      }
      // soft glow at cursor
      if (pointer.strength > 0.02) {
        const g = ctx!.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 90);
        g.addColorStop(0, `rgba(255, 200, 0, ${0.14 * pointer.strength})`);
        g.addColorStop(1, "rgba(255, 200, 0, 0)");
        ctx!.fillStyle = g;
        ctx!.fillRect(pointer.x - 90, pointer.y - 90, 180, 180);
      }

      raf = requestAnimationFrame(frame);
    }

    function onVisibility() {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (!running) { running = true; raf = requestAnimationFrame(frame); }
    }

    resize();
    window.addEventListener("resize", resize);
    {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("pointerup", (e) => { if (e.pointerType === "touch") onLeave(); }, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      raf = requestAnimationFrame(frame);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      <div className="ambient" aria-hidden />
      <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-[1]" />
    </>
  );
}
