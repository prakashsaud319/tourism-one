export function getSupabaseStatus() {
  return {
    configured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    service: "Supabase Auth",
  };
}
export function getGeminiStatus() {
  return { configured: Boolean(process.env.GEMINI_API_KEY), service: "Gemini API" };
}
export async function requestAiTripPlan() {
  if (!process.env.GEMINI_API_KEY) {
    return { ok: false as const, code: "GEMINI_NOT_CONFIGURED", message: "Gemini is not configured yet. The Phase 1 planner uses a transparent rule-based outline." };
  }
  return { ok: false as const, code: "GEMINI_ADAPTER_PENDING", message: "The Gemini service boundary is ready; the provider adapter is a Phase 2 task." };
}
