import Link from "next/link";
import { TicketDots } from "@/components/DotTitle";
import { EventName } from "@/components/EventName";
import { RegisterLink } from "@/components/RegisterLink";
import type { TakshEvent } from "@/lib/events";

export function EventTicket({ event, link }: { event: TakshEvent; link: { label: string; href: string } }) {
  return (
    <article className="pass">
      <div className="pass-main">
        <h2 className="pass-event"><EventName name={event.name} /></h2>
        <p>
          {event.prize && <b>{event.prize}</b>}
          {event.details}
        </p>
        <div className="go">
          <RegisterLink event={event} className="btn btn-light" />
          <Link className="btn btn-line" href={link.href}>{link.label}</Link>
        </div>
      </div>
      <div className="pass-stub">
        <TicketDots />
        <p><b>29</b> January 2027<br />Friday, Pune</p>
      </div>
    </article>
  );
}
