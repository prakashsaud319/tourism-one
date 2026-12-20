import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/modules/ai/rate-limit";
import { calculateBudget } from "@/modules/ai/assistant-engine";
import { aiBudgetSchema } from "@/schemas/forms";

export async function POST(request: Request) {
  if (!rateLimit(`ai-budget:${clientKey(request)}`)) {
    return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  }
  const parsed = aiBudgetSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid budget." }, { status: 400 });
  }
  return NextResponse.json({
    data: calculateBudget(parsed.data.items, parsed.data.travellers, parsed.data.days),
  });
}
