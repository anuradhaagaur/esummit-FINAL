import Link from "next/link";
import { EventName } from "@/components/EventName";
import { EventPoster } from "@/components/EventPoster";
import { RegisterLink } from "@/components/RegisterLink";
import type { TakshEvent } from "@/lib/events";

export function EventFeature({ event }: { event: TakshEvent }) {
  return (
    <article className="feature">
      <div className="card-top">
        <div className="poster">
          <EventPoster event={event} sizes="(max-width: 1000px) 100vw, 560px" />
        </div>
        <div className="card-title"><h3><EventName name={event.name} /></h3></div>
      </div>
      <div className="feature-body">
        {event.tagline && <p className="tag">{event.tagline}</p>}
        <p>{event.summary}</p>
        {/* The category shows on the event's own page. Here it would break the one row of facts. */}
        <EventFacts event={{ ...event, category: "" }} />
        {event.schedule.length > 0 && (
          <ol className="steps">
            {event.schedule.map((item, idx) => (
              <li key={idx}><b>{item.title}</b><span>{item.detail}</span></li>
            ))}
          </ol>
        )}
        <p className="go">
          <Link className={event.unstop_url ? "btn btn-line" : "btn"} href={`/events/${event.slug}`} aria-label={`View details of ${event.name}`}>
            View details
          </Link>
          <RegisterLink event={event} />
        </p>
      </div>
    </article>
  );
}

export function EventFacts({ event }: { event: TakshEvent }) {
  const facts = [
    ["Prizes", event.prize],
    ["Team and format", event.details],
    ["Category", event.category],
  ].filter(([, value]) => value);
  return (
    <dl className="numbers">
      {facts.map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}
