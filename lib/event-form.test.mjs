import assert from "node:assert/strict";
import { test } from "node:test";
import { contactHref, dateBadge, imageBytes, parseEventForm } from "./event-form.ts";

function form(entries) {
  const data = new FormData();
  entries.forEach(([key, value]) => data.append(key, value));
  return data;
}

test("builds a row, a slug and paired lists", () => {
  const row = parseEventForm(
    form([
      ["name", " Pitch Night! "],
      ["rules", "One\n\n Two "],
      ["prizes.title", "Winner"],
      ["prizes.detail", "₹50,000"],
      ["prizes.title", ""],
      ["prizes.detail", ""],
      ["prizes.title", "Runner-up"],
      ["prizes.detail", "₹20,000"],
    ])
  );
  assert.equal(row.slug, "pitch-night");
  assert.equal(row.published, false);
  assert.equal(row.unstop_url, null);
  assert.deepEqual(row.rules, ["One", "Two"]);
  assert.deepEqual(row.prizes, [
    { title: "Winner", detail: "₹50,000" },
    { title: "Runner-up", detail: "₹20,000" },
  ]);
});

test("accepts only Unstop registration links", () => {
  const parse = (url) =>
    parseEventForm(form([["name", "A"], ["unstop_url", url]])).unstop_url;
  for (const pasted of [
    "https://unstop.com/p/x-1",
    "http://unstop.com/p/x-1",
    " unstop.com/p/x-1 ",
    "HTTPS://Unstop.com/p/x-1",
  ]) {
    assert.equal(parse(pasted), "https://unstop.com/p/x-1");
  }
  assert.equal(parse("www.unstop.com/p/x"), "https://www.unstop.com/p/x");
  assert.equal(parse(""), null);
  for (const bad of [
    "javascript:alert(1)//unstop.com/",
    "https://unstop.com.evil.io/",
    "https://unstop.com@evil.io/",
    "https://evil.io/unstop.com/",
    "not a link",
    "https://evilunstop.com/",
  ]) {
    assert.throws(() => parse(bad), /Unstop link/);
  }
});

test("rejects a missing name, a bad slug and a row without a title", () => {
  assert.throws(() => parseEventForm(form([])), /name/);
  assert.throws(() => parseEventForm(form([["name", "A"], ["slug", "../x"]])));
  assert.throws(
    () => parseEventForm(form([["name", "A"], ["faqs.title", ""], ["faqs.detail", "x"]])),
    /no title/
  );
});

test("links emails, phones and https addresses only", () => {
  assert.equal(contactHref("a@b.co"), "mailto:a@b.co");
  assert.equal(contactHref("+91 98765 43210"), "tel:+919876543210");
  assert.equal(contactHref("https://x.y/z"), "https://x.y/z");
  assert.equal(contactHref("javascript:alert(1)"), undefined);
  assert.equal(contactHref("Desk 4"), undefined);
});

test("reads a date from a schedule detail", () => {
  assert.deepEqual(dateBadge("30 Dec 2026 · Online"), { day: "30", month: "Dec" });
  assert.deepEqual(dateBadge("From 5 January 2027"), { day: "5", month: "Jan" });
  assert.equal(dateBadge("Top 6 teams · NST Pune"), undefined);
  assert.equal(dateBadge("5 marketing teams"), undefined);
});

test("adds up the poster and the background", () => {
  const file = (bytes) => new File([new Uint8Array(bytes)], "a.png", { type: "image/png" });
  assert.equal(imageBytes(form([["poster", file(30)], ["background", file(12)]])), 42);
  assert.equal(imageBytes(form([["name", "A"]])), 0);
});
