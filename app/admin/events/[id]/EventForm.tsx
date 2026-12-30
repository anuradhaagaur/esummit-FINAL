"use client";

import { createContext, startTransition, useActionState, useContext, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import Image from "next/image";
import { EventPoster } from "@/components/EventPoster";
import { EventTabs } from "@/components/EventTabs";
import {
  imageBytes,
  IMAGES_MAX_BYTES,
  IMAGES_TOO_LARGE,
  LIST_FIELDS,
} from "@/lib/event-form";
import type { EventItem, TakshEvent } from "@/lib/events";
import { saveEvent } from "../../actions";

function Field({
  label,
  hint,
  ...input
}: { label: string; hint?: string } & ComponentProps<"input">) {
  return (
    <label>
      {label}
      <input {...input} />
      {hint && <span className="hint">{hint}</span>}
    </label>
  );
}

function TextArea({
  label,
  hint,
  ...textarea
}: { label: string; hint?: string } & ComponentProps<"textarea">) {
  return (
    <label>
      {label}
      <textarea rows={4} {...textarea} />
      {hint && <span className="hint">{hint}</span>}
    </label>
  );
}

const SECTIONS = [
  { id: "basics", label: "Basics" },
  { id: "registration", label: "Registration" },
  { id: "poster", label: "Poster" },
  { id: "background", label: "Background" },
  { id: "about", label: "About and rules" },
  { id: "schedule", label: "Schedule" },
  { id: "prizes", label: "Prizes" },
  { id: "announcements", label: "Announcements" },
  { id: "contacts", label: "Contacts" },
  { id: "faqs", label: "Q&A" },
] as const;

/** Goes in front of each section id: Next.js can keep two event forms in the document. */
const FormKey = createContext("new");

function Section({
  id,
  hint,
  children,
}: {
  id: (typeof SECTIONS)[number]["id"];
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section id={`${useContext(FormKey)}-${id}`} className="fields">
      <div className="fields-head">
        <h2>{SECTIONS.find((section) => section.id === id)?.label}</h2>
        {hint && <p>{hint}</p>}
      </div>
      <div className="fields-body">{children}</div>
    </section>
  );
}

/** A list of title and detail pairs. The server reads the `<name>.title` and `<name>.detail` fields in order. */
function ListField({
  name,
  hint,
  items = [],
  titleLabel,
  detailLabel,
}: {
  name: (typeof LIST_FIELDS)[number];
  hint: string;
  items?: EventItem[];
  titleLabel: string;
  detailLabel: string;
}) {
  const [rows, setRows] = useState(() =>
    items.map((item, key) => ({ ...item, key }))
  );
  const [nextKey, setNextKey] = useState(items.length);

  return (
    <Section id={name} hint={hint}>
      {rows.map((row, idx) => (
        <div
          key={row.key}
          className="pair"
        >
          <label>
            {titleLabel}
            <input
              name={`${name}.title`}
              defaultValue={row.title}
            />
          </label>
          <label>
            {detailLabel}
            <textarea
              name={`${name}.detail`}
              defaultValue={row.detail}
              rows={2}
            />
          </label>
          <button
            type="button"
            aria-label={`Remove row ${idx + 1} from ${name}`}
            onClick={() => setRows(rows.filter((r) => r.key !== row.key))}
            className="btn btn-s btn-line"
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => {
          setRows([...rows, { key: nextKey, title: "", detail: "" }]);
          setNextKey(nextKey + 1);
        }}
        className="btn btn-s btn-line"
      >
        Add row
      </button>
    </Section>
  );
}

export function EventForm({ event }: { event: TakshEvent | null }) {
  const [state, action, pending] = useActionState(saveEvent, null);
  const formKey = event?.id ?? "new";
  const [tabs] = useState(() => SECTIONS.map(({ id, label }) => ({ id: `${formKey}-${id}`, label })));
  const [imageError, setImageError] = useState("");
  const error = imageError || state?.error;

  return (
    <form
      // Used only if the admin submits before the page has loaded its script.
      action={action}
      // React clears the fields after a form action, so an error would lose the edits. This prevents that.
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        // Next.js rejects a request that is too large before saveEvent can report it.
        const tooLarge = imageBytes(form) > IMAGES_MAX_BYTES;
        setImageError(tooLarge ? IMAGES_TOO_LARGE : "");
        if (tooLarge) return;
        startTransition(() => action(form));
      }}
      className="editor"
    >
      <input type="hidden" name="id" value={event?.id ?? ""} />

      <EventTabs sections={tabs} label="Form sections" />

      <FormKey value={formKey}>
      <div className="wrap">
        <Section id="basics">
          <Field label="Name" name="name" required defaultValue={event?.name} />
          <Field label="Tagline" name="tagline" defaultValue={event?.tagline} />
          <TextArea
            label="Short description"
            name="summary"
            rows={3}
            defaultValue={event?.summary}
            hint="Shows on event cards and at the top of the event page."
          />
          <div className="two">
            <Field
              label="Category"
              name="category"
              placeholder="Marketing"
              defaultValue={event?.category}
            />
            <Field
              label="Prize pool"
              name="prize"
              placeholder="₹40,000"
              defaultValue={event?.prize}
            />
            <Field
              label="Team size and venue"
              name="details"
              placeholder="Teams of 2–4 · NST Pune"
              defaultValue={event?.details}
            />
            <Field
              label="Display order"
              name="sort_order"
              type="number"
              defaultValue={event?.sort_order ?? 0}
              hint="Lower numbers show first."
            />
          </div>
          <Field
            label="Page address"
            name="slug"
            defaultValue={event?.slug}
            hint="The last part of /events/… Leave it empty to make it from the name. If you change it, old links stop working."
          />
        </Section>

        <Section
          id="registration"
          hint="People register on Unstop. This link opens from the Register button on the event."
        >
          <Field
            label="Unstop registration link"
            name="unstop_url"
            inputMode="url"
            autoComplete="off"
            placeholder="https://unstop.com/competitions/…"
            defaultValue={event?.unstop_url ?? ""}
            hint='Without a link, the button says "Registration opens soon".'
          />
          {event?.unstop_url && (
            <a
              href={event.unstop_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-s btn-line"
            >
              Test the saved link
            </a>
          )}
        </Section>

        <Section id="poster">
          {event?.poster_url && (
            <div className="poster">
              <EventPoster event={event} sizes="260px" />
            </div>
          )}
          <Field
            label={event?.poster_url ? "Replace the poster" : "Add a poster"}
            name="poster"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hint="PNG, JPG or WebP. 4 MB or smaller. A 4:5 portrait shape fits best."
          />
        </Section>

        <Section
          id="background"
          hint="This image fills the top of the event page, behind the name and the prizes."
        >
          {event?.background_url && (
            <>
              <div className="poster wide">
                <Image src={event.background_url} alt="Current background" fill sizes="(max-width: 1000px) 100vw, 640px" />
              </div>
              <label className="check">
                <input type="checkbox" name="remove_background" />
                Remove this background
              </label>
            </>
          )}
          <Field
            label={event?.background_url ? "Replace the background" : "Add a background"}
            name="background"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hint="PNG, JPG or WebP. The poster and the background can be 4 MB together. A wide photo, 1920 × 1080 or larger, fits best. Without one, the page shows the Takshashila drawing."
          />
        </Section>

        <Section id="about">
          <TextArea
            label="About"
            name="about"
            rows={12}
            defaultValue={event?.about}
            hint="Leave an empty line between paragraphs. Start a line with • to make a list. The line above a list becomes its heading."
          />
          <TextArea
            label="Rules"
            name="rules"
            rows={8}
            defaultValue={event?.rules.join("\n")}
            hint="Write one rule on each line."
          />
        </Section>

        <ListField
          name="schedule"
          hint="Rounds and sessions, in order."
          items={event?.schedule}
          titleLabel="Round or session"
          detailLabel="Date, time or place"
        />
        <ListField
          name="prizes"
          hint="What each position wins."
          items={event?.prizes}
          titleLabel="Position"
          detailLabel="Prize"
        />
        <ListField
          name="announcements"
          hint="News for participants. Put the newest first."
          items={event?.announcements}
          titleLabel="Title"
          detailLabel="Message"
        />
        <ListField
          name="contacts"
          hint="These details are public on the event page."
          items={event?.contacts}
          titleLabel="Name and role"
          detailLabel="Email, phone or https link"
        />
        <ListField
          name="faqs"
          hint="Questions that participants ask."
          items={event?.faqs}
          titleLabel="Question"
          detailLabel="Answer"
        />

      </div>
      </FormKey>

      <div className="save">
        <div className="wrap">
          {error && <p role="alert" className="alert">{error}</p>}
          <label className="check">
            <input type="checkbox" name="published" defaultChecked={event?.published} />
            Show on the website
          </label>
          <button type="submit" disabled={pending} className="btn">
            {pending ? "Saving…" : "Save event"}
          </button>
        </div>
      </div>
    </form>
  );
}
