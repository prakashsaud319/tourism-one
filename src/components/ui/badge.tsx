import { cn } from "@/lib/utils";
export function Badge({ children, tone = "green", className }: { children: React.ReactNode; tone?: "green" | "sand" | "clay" | "muted"; className?: string }) {
  const tones = { green: "bg-forest-50 text-forest-800", sand: "bg-sand text-[#6b5320]", clay: "bg-[#f7e3d8] text-[#8a3f1d]", muted: "bg-black/5 text-ink/65" };
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em]", tones[tone], className)}>{children}</span>;
}
