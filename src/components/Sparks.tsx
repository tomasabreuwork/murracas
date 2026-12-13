"use client";
import { useEffect, useRef } from "react";

type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; kind: 0 | 1 };

/**
 * Faíscas e brasas em canvas 2D (leve, sem dependências).
 * - kind 0: faíscas que saltam de um ponto de soldadura e caem com gravidade
 * - kind 1: brasas que sobem lentamente pelo ecrã
 * Pausa fora do ecrã / separador oculto. Não corre com "reduced motion".
 */
export default function Sparks({ ox = 0.68, oy = 0.42, density = 1, className = "" }: { ox?: number; oy?: number; density?: number; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current;
    if (!c || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0, raf = 0, visible = true, last = performance.now();
    const ps: P[] = [];

    const resize = () => {
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(c);

    const spawnSpark = () => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3;
      const sp = 120 + Math.random() * 320;
      ps.push({ x: w * ox, y: h * oy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 0.5 + Math.random() * 0.9, size: 0.6 + Math.random() * 1.4, kind: 0 });
    };
    const spawnEmber = () => {
      ps.push({ x: Math.random() * w, y: h + 10, vx: (Math.random() - 0.5) * 14, vy: -(18 + Math.random() * 40), life: 0, max: 5 + Math.random() * 6, size: 0.8 + Math.random() * 1.8, kind: 1 });
    };

    let burst = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      // rajadas irregulares, como um arco real
      burst -= dt;
      if (burst < 0) burst = Math.random() < 0.3 ? 0.35 + Math.random() * 0.4 : 0.05;
      const rate = burst > 0.2 ? 90 : 18;
      for (let i = 0; i < rate * dt * density; i++) spawnSpark();
      if (Math.random() < 3 * dt * density) spawnEmber();

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.life += dt;
        if (p.life > p.max) {
          ps.splice(i, 1);
          continue;
        }
        const t = 1 - p.life / p.max;
        if (p.kind === 0) {
          p.vy += 520 * dt;
          p.vx *= 0.99;
          const px = p.x, py = p.y;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          ctx.strokeStyle = `rgba(255, ${190 + 50 * t | 0}, ${120 * t | 0}, ${t})`;
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        } else {
          p.x += (p.vx + Math.sin(now / 900 + i) * 8) * dt;
          p.y += p.vy * dt;
          const flick = 0.6 + Math.sin(now / 120 + i * 7) * 0.4;
          ctx.fillStyle = `rgba(233, 205, 163, ${Math.min(1, t * 2) * 0.7 * flick * Math.min(1, p.life)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(c);
    const onVis = () => (visible = !document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [ox, oy, density]);

  return <canvas ref={canvas} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
