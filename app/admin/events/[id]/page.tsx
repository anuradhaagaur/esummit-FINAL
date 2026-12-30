import Link from "next/link";
import { notFound } from "next/navigation";
import { EventName } from "@/components/EventName";
import type { TakshEvent } from "@/lib/events";
import { requireAdmin } from "@/lib/supabase-server";
import { EventForm } from "./EventForm";

// Reads the session cookie, so the page renders on each request.
export const instant = false;

/** `/admin/events/new` adds an event. `/admin/events/<uuid>` edits one. */
export default async function EditEventPage({
  params,
}: PageProps<"/admin/events/[id]">) {
  const supabase = await requireAdmin();
  const { id } = await params;

  let event: TakshEvent | null = null;
  if (id !== "new") {
    const { data } = await supabase
      .from("events")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (!data) notFound();
    event = data;
  }

  return (
    <>
      <div className="band">
        <div className="wrap">
          <div>
            <Link href="/admin">All events</Link>
            {event
              ? <h1 className="edit-name"><EventName name={event.name} /></h1>
              : <h1>Add an <em>event</em></h1>}
          </div>
          {event?.published && <Link href={`/events/${event.slug}`} className="btn btn-line">View page</Link>}
        </div>
      </div>
      <EventForm key={id} event={event} />
    </>
  );
}
