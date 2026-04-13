"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface PipelineChartProps {
  data: { stage: string; count: number; value: number; color: string }[];
}

export function PipelineChart({ data }: PipelineChartProps) {
  if (data.length === 0) {
    return <div className="text-sm text-muted-foreground text-center py-8">No pipeline data available.</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis 
          dataKey="stage" 
          tick={{ fontSize: 12 }} 
          className="fill-muted-foreground" 
        />
        <YAxis 
          tick={{ fontSize: 12 }} 
          className="fill-muted-foreground" 
        />
        <Tooltip
          formatter={((value: any, name: string) => [
            name === "value" ? `$${Number(value).toLocaleString()}` : value,
            name === "value" ? "Value" : "Count",
          ]) as any}
          contentStyle={{
            backgroundColor: "hsl(var(--popover))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
            color: "hsl(var(--foreground))",
          }}
        />
        <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
