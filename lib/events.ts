import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { FALLBACK_EVENTS } from "@/lib/taksh-data";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-env";

/** One row of a schedule, prize list, announcement list, contact list or Q&A list. */
export interface EventItem {
  title: string;
  detail: string;
}

/** A row of the Supabase `events` table (supabase/migrations). */
export interface TakshEvent {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  summary: string;
  about: string;
  details: string;
  prize: string;
  poster_url: string | null;
  /** Behind the text at the top of the event page. Without it, the page shows Takshashila. */
  background_url?: string | null;
  unstop_url: string | null;
  schedule: EventItem[];
  prizes: EventItem[];
  announcements: EventItem[];
  contacts: EventItem[];
  faqs: EventItem[];
  rules: string[];
  sort_order: number;
  published: boolean;
}

/** Published events. Admin actions expire the "events" tag, so changes show at once. */
export async function getEvents(): Promise<TakshEvent[]> {
  "use cache";
  cacheTag("events");
  cacheLife("minutes");

  if (!SUPABASE_URL || !SUPABASE_KEY) return FALLBACK_EVENTS;

  const { data, error } = await createClient(SUPABASE_URL, SUPABASE_KEY)
    .from("events")
    .select("*")
    .eq("published", true)
    .order("sort_order")
    .order("name");
  // Throw, so a failed query is never cached as an empty list.
  if (error) throw new Error(`Could not load events: ${error.message}`);
  return data;
}
