"use client";

import { useEffect, useRef } from "react";

const TITLE = "TAKSH ’27 E-Summit";
const PLACE = "Newton School of Technology, Pune";
const SITE = "https://taksh.shark-sphere.com/";

/* An all-day event ends on the next day in Google's links. Keep the date the same as in /assets/taksh-27.ics */
const GOOGLE = `https://calendar.google.com/calendar/render?${new URLSearchParams({
  action: "TEMPLATE", text: TITLE, dates: "20270129/20270130", location: PLACE, details: SITE,
})}`;
/* Outlook shows a "+" as it is, so spaces must be %20 */
const OUTLOOK = `https://outlook.live.com/calendar/0/deeplink/compose?${new URLSearchParams({
  path: "/calendar/action/compose", rru: "addevent", subject: TITLE, startdt: "2027-01-29", enddt: "2027-01-30", allday: "true", location: PLACE, body: SITE,
}).toString().replaceAll("+", "%20")}`;

/** A ticket button that opens a choice of calendars. */
export function AddToCalendar() {
  const box = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const el = box.current!;
    const outside = (e: PointerEvent) => { if (!el.contains(e.target as Node)) el.open = false; };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !el.open) return;
      el.open = false;
      el.querySelector("summary")!.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <details ref={box} className="cal" onClick={(e) => { if ((e.target as Element).closest("a")) box.current!.open = false; }}>
      <summary>
        <span className="cal-ticket">
          <span className="cal-date" aria-hidden="true"><b>29</b> Jan</span>
          <span className="cal-label">Add to calendar</span>
        </span>
      </summary>
      <ul>
        <li><a href={GOOGLE} target="_blank" rel="noopener">Google Calendar</a></li>
        {/* No `download`, so that iPhones open the event. The target keeps the page change animation off this link. */}
        <li><a href="/assets/taksh-27.ics" target="_self">Apple Calendar</a></li>
        <li><a href={OUTLOOK} target="_blank" rel="noopener">Outlook</a></li>
      </ul>
    </details>
  );
}
