import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./config";

/** Browser Supabase client, or null when the project is not configured yet. */
export function createSupabaseBrowserClient() {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured || !url || !anonKey) return null;
  return createBrowserClient(url, anonKey);
}
