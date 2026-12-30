"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  imageBytes,
  IMAGES_MAX_BYTES,
  IMAGES_TOO_LARGE,
  parseEventForm,
} from "@/lib/event-form";
import { createSupabase, requireAdmin } from "@/lib/supabase-server";

export type FormState = { error: string } | null;

const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

type Supabase = Awaited<ReturnType<typeof createSupabase>>;

/** Deletes an uploaded poster or background. Images in /public are not in storage, so they stay. */
async function removeImage(supabase: Supabase, url?: string | null) {
  const path = url?.split("/storage/v1/object/public/posters/")[1];
  if (!path) return;
  const { data, error } = await supabase.storage.from("posters").remove([path]);
  // The event is already saved, so an image that stays in storage must not show as a failed save.
  if (error || data.length === 0) {
    console.error(`Image ${path} was not deleted.`, error?.message ?? "");
  }
}

/** Stores a poster or background and returns its public URL. Throws an Error with a message for the admin. */
async function uploadImage(supabase: Supabase, file: File, label: string) {
  const extension = IMAGE_TYPES[file.type];
  if (!extension) throw new Error(`The ${label} must be a PNG, JPG or WebP.`);
  const path = `${crypto.randomUUID()}.${extension}`;
  const bucket = supabase.storage.from("posters");
  const { error } = await bucket.upload(path, file, {
    contentType: file.type,
    // Each upload has a new name, so browsers can keep it for a year.
    cacheControl: "31536000",
  });
  if (error) throw new Error(`The ${label} did not upload: ${error.message}`);
  return bucket.getPublicUrl(path).data.publicUrl;
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await createSupabase();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? ""),
    password: String(form.get("password") ?? ""),
  });
  if (error) return { error: error.message };

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    await supabase.auth.signOut({ scope: "local" });
    return { error: "This account does not have admin access." };
  }
  // The browser can hold a cached redirect from before the login.
  revalidatePath("/admin", "layout");
  redirect("/admin");
}

export async function logout() {
  const supabase = await createSupabase();
  await supabase.auth.signOut({ scope: "local" });
  revalidatePath("/admin", "layout");
  redirect("/admin/login");
}

export async function saveEvent(
  _: FormState,
  form: FormData
): Promise<FormState> {
  const supabase = await requireAdmin();

  type Images = Partial<Record<"poster_url" | "background_url", string | null>>;
  let row: ReturnType<typeof parseEventForm>;
  const images: Images = {};
  const removeImages = async ({ poster_url, background_url }: Images) => {
    await removeImage(supabase, poster_url);
    await removeImage(supabase, background_url);
  };
  try {
    row = parseEventForm(form);
    if (imageBytes(form) > IMAGES_MAX_BYTES) throw new Error(IMAGES_TOO_LARGE);
    if (form.get("remove_background") === "on") images.background_url = null;
    for (const label of ["poster", "background"] as const) {
      const file = form.get(label);
      if (file instanceof File && file.size > 0) {
        images[`${label}_url`] = await uploadImage(supabase, file, label);
      }
    }
  } catch (error) {
    await removeImages(images);
    return { error: (error as Error).message };
  }

  const id = String(form.get("id") ?? "");
  const events = supabase.from("events");
  const { data: before } =
    id && Object.keys(images).length > 0
      ? await events.select("*").eq("id", id).maybeSingle()
      : { data: null };
  const { data, error } = await (
    id
      ? events.update({ ...row, ...images }).eq("id", id)
      : events.insert({ ...row, ...images })
  ).select("id");
  if (error || data.length === 0) await removeImages(images);
  if (error?.code === "23505") {
    return { error: "Another event already uses this page address." };
  }
  if (error?.code === "PGRST204") {
    return { error: "The database has no place for a background image yet. Run supabase/migrations/20261230000000_event_background.sql in the Supabase SQL Editor." };
  }
  if (error) return { error: `The event was not saved: ${error.message}` };
  if (data.length === 0) return { error: "This event no longer exists." };
  // Only the images that this save replaced or removed.
  if (before) {
    await removeImages({
      poster_url: "poster_url" in images ? before.poster_url : null,
      background_url: "background_url" in images ? before.background_url : null,
    });
  }

  updateTag("events");
  redirect("/admin?saved=1");
}

export async function setPublished(form: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("events")
    .update({ published: form.get("published") === "true" })
    .eq("id", String(form.get("id")));
  if (error) throw new Error(error.message);
  updateTag("events");
  redirect("/admin");
}

export async function deleteEvent(form: FormData) {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("events")
    .delete()
    .eq("id", String(form.get("id")))
    .select("*");
  if (error) throw new Error(error.message);
  await removeImage(supabase, data[0]?.poster_url);
  await removeImage(supabase, data[0]?.background_url);
  updateTag("events");
  redirect("/admin");
}
