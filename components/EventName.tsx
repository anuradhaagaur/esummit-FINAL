import type { CSSProperties } from "react";

/** "Karobaar: The CEO Challenge" becomes a large serif "Karobaar" with the rest under it. A long word makes it smaller, so it does not break. */
export function EventName({ name }: { name: string }) {
  const [first, ...rest] = name.split(": ");
  const longest = Math.max(...first.split(" ").map((word) => word.length));
  return (
    <>
      <em style={{ "--fit": Math.min(1, 9 / longest) } as CSSProperties}>{first}</em> {rest.join(": ")}
    </>
  );
}
