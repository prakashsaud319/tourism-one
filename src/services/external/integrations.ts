export function getSupabaseStatus() {
  return {
    configured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    service: "Supabase Auth",
  };
}
export function getGeminiStatus() {
  return { configured: Boolean(process.env.GEMINI_API_KEY), service: "Gemini API" };
}
