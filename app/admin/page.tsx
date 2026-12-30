import Link from "next/link";
import { EventName } from "@/components/EventName";
import { EventPoster } from "@/components/EventPoster";
import type { TakshEvent } from "@/lib/events";
import { requireAdmin } from "@/lib/supabase-server";
import { logout, setPublished } from "./actions";
import { DeleteButton } from "./DeleteButton";

// Reads the session cookie, so the page renders on each request.
export const instant = false;

export default async function AdminPage({
  searchParams,
}: PageProps<"/admin">) {
  const supabase = await requireAdmin();
  const { saved } = await searchParams;
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("sort_order")
    .order("name");
  if (error) throw new Error(error.message);
  const events: TakshEvent[] = data;

  return (
    <>
      <div className="band">
        <div className="wrap">
          <h1>Your <em>events</em></h1>
          <div className="row">
            <Link href="/admin/events/new" className="btn">Add event</Link>
            <form action={logout}>
              <button type="submit" className="btn btn-line">Sign out</button>
            </form>
          </div>
        </div>
      </div>

      <div className="wrap items">
        {saved && <p role="status" className="notice">Event saved.</p>}
        {events.length === 0 && <p className="tag">There are no events. Add the first one.</p>}

        <ul>
          {events.map((event) => (
            <li key={event.id} className="item">
              <div className="poster">
                <EventPoster event={event} sizes="(max-width: 700px) 100vw, 250px" />
              </div>
              <div className="item-body">
                <span className={event.published ? "badge" : "badge draft"}>
                  {event.published ? "Published" : "Draft"}
                </span>
                <h2><EventName name={event.name} /></h2>
                <p>{[event.prize, event.details].filter(Boolean).join(" · ")}</p>
                <p className="break">
                  Registration:{" "}
                  {event.unstop_url ? (
                    <a href={event.unstop_url} target="_blank" rel="noopener noreferrer">
                      {event.unstop_url.replace("https://", "")}
                    </a>
                  ) : (
                    <Link href={`/admin/events/${event.id}#${event.id}-registration`} className="missing">
                      Add the Unstop link
                    </Link>
                  )}
                </p>
                <div className="row">
                  <Link href={`/admin/events/${event.id}`} className="btn btn-s" aria-label={`Edit ${event.name}`}>Edit</Link>
                  {event.published && (
                    <Link href={`/events/${event.slug}`} className="btn btn-s btn-line" aria-label={`View the page of ${event.name}`}>View page</Link>
                  )}
                  <form action={setPublished}>
                    <input type="hidden" name="id" value={event.id} />
                    <input type="hidden" name="published" value={String(!event.published)} />
                    <button type="submit" className="btn btn-s btn-line" aria-label={`${event.published ? "Unpublish" : "Publish"} ${event.name}`}>
                      {event.published ? "Unpublish" : "Publish"}
                    </button>
                  </form>
                  <div className="end">
                    <DeleteButton id={event.id} name={event.name} />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
