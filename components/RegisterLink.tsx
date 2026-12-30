import type { TakshEvent } from "@/lib/events";

/** Registration is on Unstop only. Without a link, this is a status and not a button. */
export function RegisterLink({
  event,
  className = "btn",
}: {
  event: Pick<TakshEvent, "name" | "unstop_url">;
  className?: string;
}) {
  if (!event.unstop_url) return <span>Registration opens soon.</span>;
  return (
    <a
      className={className}
      href={event.unstop_url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Register for ${event.name} on Unstop (opens in a new tab)`}
    >
      Register on Unstop
    </a>
  );
}
