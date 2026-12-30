import Image from "next/image";
import type { TakshEvent } from "@/lib/events";

/** The cover image saved in the admin panel. Fills its parent. Shows the event name if there is no image. */
export function EventPoster({ event, sizes }: { event: Pick<TakshEvent, "name" | "poster_url">; sizes: string }) {
  if (!event.poster_url) return <span className="poster-name">{event.name}</span>;
  return <Image src={event.poster_url} alt={`${event.name} poster`} fill sizes={sizes} />;
}
