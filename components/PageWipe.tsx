"use client";

import { useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BAYER } from "@/components/dots";

const COVER = 250;
const OPEN = 300;

type Layer = { color: string; late: number };

/** Dots grow from a point until they fill the screen or, with `open`, shrink away from it. */
function play(canvas: HTMLCanvasElement, x0: number, y0: number, ms: number, layers: Layer[], open: boolean) {
  const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  const dot = w < 700 ? 14 : 20;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const g = canvas.getContext("2d")!;
  g.scale(dpr, dpr);
  const far = Math.hypot(Math.max(x0, w - x0), Math.max(y0, h - y0));
  const cells: [number, number, number][] = [];
  for (let j = 0; j * dot < h; j++)
    for (let i = 0; i * dot < w; i++) {
      const x = (i + 0.5) * dot, y = (j + 0.5) * dot;
      // The ordered pattern makes the edge ragged, as in the titles and the tickets.
      cells.push([x, y, (Math.hypot(x - x0, y - y0) / far) * 0.5 + BAYER[(j % 8) * 8 + (i % 8)] * 0.2]);
    }
  return new Promise<void>((done) => {
    let start = 0;
    const frame = (now: number) => {
      start ||= now;
      const t = Math.min(1, (now - start) / ms);
      g.clearRect(0, 0, w, h);
      for (const { color, late } of layers) {
        g.fillStyle = color;
        for (const [x, y, wait] of cells) {
          const grown = Math.min(1, Math.max(0, (t - wait - late) / (0.3 - late)));
          const size = (open ? 1 - grown : grown) * dot;
          if (size > 0) g.fillRect(x - size / 2, y - size / 2, size, size);
        }
      }
      if (t < 1) requestAnimationFrame(frame);
      else done();
    };
    requestAnimationFrame(frame);
  });
}

/**
 * Between two pages: dots spread from the clicked link and fill the screen, then open from the centre.
 * It stays covered while the next page loads.
 * Back and Forward, new tabs, links in the same page and the admin panel change at once.
 */
export function PageWipe() {
  const box = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [pending, go] = useTransition();
  const arrived = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!pending) arrived.current?.();
  }, [pending]);

  useEffect(() => {
    const onClick = async (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a");
      if (!link || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (link.target || link.hasAttribute("download") || link.origin !== location.origin) return;
      if (link.pathname === location.pathname || [link.pathname, location.pathname].some((p) => p.startsWith("/admin"))) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      const el = box.current!;
      if (el.dataset.state) return;

      const canvas = el.querySelector("canvas")!;
      const css = getComputedStyle(el);
      const ice = css.getPropertyValue("--ice"), berry = css.getPropertyValue("--berry");

      // A click from the keyboard has no position, so start from the link itself.
      const at = link.getBoundingClientRect();
      const x = e.detail ? e.clientX : at.x + at.width / 2, y = e.detail ? e.clientY : at.y + at.height / 2;
      el.dataset.state = "cover";
      await play(canvas, x, y, COVER, [{ color: ice, late: 0 }, { color: berry, late: 0.1 }], false);

      const here = new Promise<void>((done) => { arrived.current = done; });
      const href = link.pathname + link.search + link.hash;
      go(() => router.push(href));
      await here;
      arrived.current = null;

      el.dataset.state = "open";
      await play(canvas, innerWidth / 2, innerHeight / 2, OPEN, [{ color: berry, late: 0 }], true);
      delete el.dataset.state;
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <div ref={box} className="wipe" aria-hidden="true">
      <canvas />
    </div>
  );
}
