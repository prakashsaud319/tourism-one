"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface StatusChartRow { name: string; verified: number; pending: number; sample: number }

export function StatusChart({ data }: { data: StatusChartRow[] }) {
  return (
    <div className="h-72 w-full" aria-label="Record status chart">
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tickLine={false} axisLine={false} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
          <Tooltip />
          <Bar dataKey="verified" name="Verified / approved / replied" fill="#174a32" radius={[6, 6, 0, 0]} />
          <Bar dataKey="pending" name="Pending review" fill="#d9a441" radius={[6, 6, 0, 0]} />
          <Bar dataKey="sample" name="Sample records" fill="#c46a3d" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
