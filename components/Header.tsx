"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const LINKS = [
  { label: "Speakers", href: "/#past-speakers" },
  { label: "Events", href: "/events" },
  { label: "Agenda", href: "/#agenda" },
  { label: "FAQ", href: "/#faq" },
  { label: "Sponsors", href: "/sponsors" },
];

const LOOKS = [
  { look: "dark", label: "Dark" },
  { look: "mix", label: "Mix" },
  { look: "light", label: "Light" },
];

const GROUNDS = ["ink", "paper", "sun", "day"];

function LookButtons() {
  return (
    <div className="look" role="group" aria-label="Colours">
      {LOOKS.map(({ look, label }) => (
        <button key={look} type="button" data-look={look} title={label}>
          <i />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}

/** Colours the bar like the section under it, and runs the Mix, Dark and Light buttons. */
function startBar(bar: HTMLElement) {
  const site = bar.parentElement!;
  const root = document.documentElement;
  const ends = new AbortController();
  const { signal } = ends;
  const dark = () => root.dataset.theme === "dark";
  const setGround = (ground: string) => {
    bar.classList.remove(...GROUNDS);
    bar.classList.add(ground);
  };

  /* Dark theme: the page runs from dark to lighter blue, and the bar takes the exact page colour at the spot it sits on */
  const parts = [...site.querySelectorAll<HTMLElement>("main > section, .footer")];
  const morning = parts.findIndex((p) => p.matches("#speakers, .footer"));
  const dusk = parts.findIndex((p) => p.matches(".campus"));
  const paintBar = () => {
    if (!dark()) return;
    const y = 36;
    const i = Math.max(0, parts.findLastIndex((p) => p.getBoundingClientRect().top <= y));
    const box = parts[i].getBoundingClientRect();
    const css = getComputedStyle(parts[i]);
    const hold = parseFloat(css.getPropertyValue("--hold")) / 100 || 0;
    const t = Math.min(1, Math.max(0, ((y - box.top) / box.height - hold) / (1 - hold)));
    setGround(i >= morning || (i === dusk && t > 0.38) ? "paper" : "ink");
    bar.style.setProperty(
      "--bg",
      `color-mix(in oklab, ${css.getPropertyValue("--to")} ${(t * 100).toFixed(2)}%, ${css.getPropertyValue("--from")})`
    );
  };
  const paint = () => {
    if (dark()) paintBar();
    else bar.style.removeProperty("--bg");
  };

  let due = 0;
  addEventListener("scroll", () => {
    due ||= requestAnimationFrame(() => {
      due = 0;
      paintBar();
    });
  }, { passive: true, signal });
  const resized = new ResizeObserver(paint);
  resized.observe(site);

  let under: IntersectionObserver | undefined;
  const watchBar = () => {
    under?.disconnect();
    under = new IntersectionObserver((list) => {
      if (dark()) return;
      for (const e of list) {
        if (e.isIntersecting) setGround(GROUNDS.find((c) => e.target.classList.contains(c))!);
      }
    }, { rootMargin: `-36px 0px ${38 - innerHeight}px 0px` });
    parts.forEach((p) => under!.observe(p));
  };
  watchBar();
  addEventListener("resize", watchBar, { signal });

  /* Mix, dark or light */
  const looks = bar.querySelectorAll<HTMLElement>("[data-look]");
  const showLook = () =>
    looks.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.look === root.dataset.theme)));
  looks.forEach((b) =>
    b.addEventListener("click", () => {
      root.dataset.theme = b.dataset.look;
      try {
        localStorage.setItem("taksh-colours", b.dataset.look!);
      } catch {}
      showLook();
      watchBar();
      paint();
    }, { signal })
  );
  showLook();

  return () => {
    ends.abort();
    cancelAnimationFrame(due);
    resized.disconnect();
    under?.disconnect();
  };
}

export function Header() {
  const bar = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => startBar(bar.current!), []);

  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, []);

  return (
    <>
      <button
        type="button"
        className="skip"
        onClick={() => bar.current!.parentElement!.querySelector("main")!.focus()}
      >
        Skip to content
      </button>
      <header ref={bar} className="header day">
        <div className="wrap header-row">
          <Link className="brand" href="/#top">
            <Image className="brand-taksh" src="/assets/logos/taksh.svg" alt="TAKSH, home" width={160} height={28} loading="eager" />
            <Image className="brand-nst" src="/assets/logos/nst-white.webp" alt="Newton School of Technology" width={492} height={132} loading="eager" />
          </Link>
          <nav
            id="nav"
            className={open ? "open" : undefined}
            aria-label="Main"
            onClick={(e) => (e.target as Element).closest("a") && setOpen(false)}
          >
            {LINKS.map(({ label, href }) => (
              <Link key={href} href={href}>{label}</Link>
            ))}
            <LookButtons />
          </nav>
          <button className="menu" type="button" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
            {open ? "Close" : "Menu"}
          </button>
          <div className="header-end">
            <LookButtons />
            <Image className="on-ink" src="/assets/logos/shark-sphere-dark.webp" alt="Shark Sphere" width={202} height={283} loading="eager" />
            <Image className="on-paper" src="/assets/logos/shark-sphere.webp" alt="Shark Sphere" width={171} height={240} loading="eager" />
            <Link className="btn btn-s" href="/register">Register</Link>
          </div>
        </div>
      </header>
    </>
  );
}
