import type { EventItem, TakshEvent } from "./events";

export const LIST_FIELDS = [
  "schedule",
  "prizes",
  "announcements",
  "contacts",
  "faqs",
] as const;

/** For the poster and the background together, because they go in one request. */
export const IMAGES_MAX_BYTES = 4 * 1024 * 1024;
export const IMAGES_TOO_LARGE =
  "The images must be 4 MB or smaller together. Use smaller files, or save them one at a time.";

/** Size of the image files in the admin event form. */
export function imageBytes(form: FormData) {
  return ["poster", "background"].reduce((sum, key) => {
    const file = form.get(key);
    return sum + (file instanceof File ? file.size : 0);
  }, 0);
}

export type EventInput = Omit<TakshEvent, "id" | "poster_url" | "background_url">;

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Accepts a link as people paste it (no https://, or http://). Returns undefined if it is not an Unstop link. */
export function toUnstopUrl(value: string) {
  const withScheme = /^https?:\/\//i.test(value)
    ? value.replace(/^http:/i, "https:")
    : `https://${value}`;
  if (!URL.canParse(withScheme)) return;
  const { href } = new URL(withScheme);
  // The same check is on the database column.
  if (/^https:\/\/([a-z0-9-]+\.)*unstop\.com\//.test(href)) return href;
}

/** Turns the admin event form into a database row. Throws an Error with a message for the admin. */
export function parseEventForm(form: FormData): EventInput {
  const text = (key: string) => String(form.get(key) ?? "").trim();

  const list = (key: string): EventItem[] => {
    const details = form.getAll(`${key}.detail`);
    return form
      .getAll(`${key}.title`)
      .map((title, i) => ({
        title: String(title).trim(),
        detail: String(details[i] ?? "").trim(),
      }))
      .filter(({ title, detail }) => {
        if (!title && detail) {
          throw new Error(`A row in "${key}" has text but no title.`);
        }
        return title;
      });
  };

  const name = text("name");
  if (!name) throw new Error("Enter an event name.");

  const slug =
    text("slug") ||
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  if (!SLUG.test(slug)) {
    throw new Error(
      "The page address can use only small letters, numbers and single hyphens."
    );
  }

  const unstopUrl = text("unstop_url") && toUnstopUrl(text("unstop_url"));
  if (unstopUrl === undefined) {
    throw new Error(
      "The registration link must be an Unstop link, for example https://unstop.com/competitions/…"
    );
  }

  const sortOrder = Number(text("sort_order") || 0);
  if (!Number.isInteger(sortOrder) || Math.abs(sortOrder) > 9999) {
    throw new Error("The display order must be a whole number.");
  }

  return {
    slug,
    name,
    category: text("category"),
    tagline: text("tagline"),
    summary: text("summary"),
    about: text("about"),
    details: text("details"),
    prize: text("prize"),
    unstop_url: unstopUrl || null,
    schedule: list("schedule"),
    prizes: list("prizes"),
    announcements: list("announcements"),
    contacts: list("contacts"),
    faqs: list("faqs"),
    rules: text("rules")
      .split("\n")
      .map((rule) => rule.trim())
      .filter(Boolean),
    sort_order: sortOrder,
    published: form.get("published") === "on",
  };
}

/** Link target for a contact detail, or undefined if it is plain text. */
export function contactHref(detail: string) {
  if (/^https:\/\/\S+$/.test(detail)) return detail;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(detail)) return `mailto:${detail}`;
  if (/^\+?\d[\d\s-]{7,}$/.test(detail)) {
    return `tel:${detail.replace(/[\s-]/g, "")}`;
  }
}

/** First date in a schedule detail such as "30 Dec 2026 · Online", or undefined if it has none. */
export function dateBadge(detail: string) {
  const match = detail.match(
    /\b(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(?:uary|ruary|ch|il|e|y|ust|t|tember|ober|ember)?\b/i
  );
  return match ? { day: match[1], month: match[2] } : undefined;
}
