"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
const data = [
  { name: "Destinations", sample: 7, verified: 0 },
  { name: "Businesses", sample: 4, verified: 0 },
  { name: "Reports", sample: 0, verified: 0 },
  { name: "Users", sample: 0, verified: 0 },
];
export function AnalyticsChart() {
  return <div className="h-72 w-full" aria-label="Sample record chart"><ResponsiveContainer><BarChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} /><Tooltip /><Bar dataKey="sample" name="Sample records" fill="#c46a3d" radius={[6,6,0,0]} /><Bar dataKey="verified" name="Verified records" fill="#174a32" radius={[6,6,0,0]} /></BarChart></ResponsiveContainer></div>;
}
