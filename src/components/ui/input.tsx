import * as React from "react";
import { cn } from "@/lib/utils";
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn("h-11 w-full rounded-xl border border-forest-900/15 bg-white px-4 text-sm text-ink placeholder:text-ink/45 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100", className)} {...props} />
));
Input.displayName = "Input";
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn("min-h-32 w-full rounded-xl border border-forest-900/15 bg-white px-4 py-3 text-sm text-ink placeholder:text-ink/45 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100", className)} {...props} />
));
Textarea.displayName = "Textarea";
export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("text-sm font-semibold text-forest-900", className)} {...props} />;
}
