import { NextResponse } from "next/server";
import { calculateBudget } from "@/modules/ai/assistant-engine";
import { aiBudgetSchema } from "@/schemas/forms";

export async function POST(request: Request) {
  const parsed = aiBudgetSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid budget." }, { status: 400 });
  }
  return NextResponse.json({
    data: calculateBudget(parsed.data.items, parsed.data.travellers, parsed.data.days),
  });
}
