"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { startTicketDots, startTitleDots } from "./dots";

/** Put an `h1` in this. The dots cross it once, then follow the mouse. */
export function DotTitle({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => startTitleDots(ref.current!), []);
  return (
    <div className="dither" ref={ref}>
      <div className="words">{children}</div>
      <canvas aria-hidden="true" />
    </div>
  );
}

/** The dots on a ticket stub. */
export function TicketDots() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => startTicketDots(ref.current!), []);
  return <canvas className="pass-art" ref={ref} aria-hidden="true" />;
}
