import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-env";

/** Supabase client that acts as the signed-in user. */
export async function createSupabase() {
  const cookieStore = await cookies();
  // The client reads the clock, which Next.js does not allow in a prerender.
  await io();
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error("Supabase is not configured. See .env.example.");
  }
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Pages cannot set cookies. proxy.ts refreshes the session for them.
        }
      },
    },
  });
}

/** Call first in every admin page and action. Row level security checks again. */
export async function requireAdmin() {
  const supabase = await createSupabase();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login");
  return supabase;
}
