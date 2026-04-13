"use client";

import { useMemo, useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";

type AggregateData = {
  stage: string;
  totalValue: number;
  count: number;
};

interface PipelineFunnelChartProps {
  data: AggregateData[];
}

export function PipelineFunnelChart({ data }: PipelineFunnelChartProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const { totalValue, totalCount } = useMemo(() => {
    return data.reduce(
      (acc, curr) => ({
        totalValue: acc.totalValue + curr.totalValue,
        totalCount: acc.totalCount + curr.count,
      }),
      { totalValue: 0, totalCount: 0 }
    );
  }, [data]);

  const avgValue = totalCount > 0 ? totalValue / totalCount : 0;

  if (!isMounted) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={`skel-top-${i}`} className="bg-slate-800 border-slate-700">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <Skeleton className="h-4 w-1/2 bg-slate-700/50" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-3/4 bg-slate-700/50" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="bg-slate-800 border-slate-700 pt-6">
          <CardContent>
            <div className="h-[400px] w-full flex items-center justify-center">
              <Skeleton className="h-[350px] w-full bg-slate-700/50 rounded-lg animate-pulse" />
            </div>
          </CardContent>
        </Card>
        <div className="grid gap-4 md:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <Card key={`skel-bottom-${i}`} className="bg-slate-800 border-slate-700">
              <CardContent className="p-4 flex flex-col items-center justify-center space-y-2">
                <Skeleton className="h-4 w-16 bg-slate-700/50" />
                <Skeleton className="h-6 w-20 bg-slate-700/50" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">
              Total Pipeline Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-100">
              {formatCurrency(totalValue)}
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">
              Open Deals Count
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-100">
              {totalCount}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">
              Avg Deal Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-100">
              {formatCurrency(avgValue)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-slate-800 border-slate-700 pt-6">
        <CardContent>
          <div className="h-[400px] w-full flex items-center justify-center">
            {isMounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis 
                    dataKey="stage" 
                    tick={{ fill: "#94A3B8", fontSize: 12 }} 
                    axisLine={{ stroke: "#334155" }}
                    tickLine={false}
                    dy={10}
                  />
                  <YAxis 
                    tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} 
                    tick={{ fill: "#94A3B8", fontSize: 12 }} 
                    axisLine={false}
                    tickLine={false}
                    dx={-10}
                  />
                  <Tooltip
                    cursor={{ fill: "#1e293b", opacity: 0.4 }}
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const value = payload[0].value as number;
                        const count = payload[0].payload.count;
                        const pct = totalValue > 0 ? ((value / totalValue) * 100).toFixed(1) : "0";
                        
                        return (
                          <div className="bg-slate-900 border border-slate-700 p-3 rounded-lg shadow-xl">
                            <p className="font-medium text-slate-200 mb-2">{label}</p>
                            <div className="space-y-1">
                              <p className="text-sm text-indigo-400 font-semibold">
                                {formatCurrency(value)}
                              </p>
                              <p className="text-xs text-slate-400">
                                {count} deal{count !== 1 ? 's' : ''} ({pct}%)
                              </p>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar 
                    dataKey="totalValue" 
                    fill="#6366F1" 
                    radius={[4, 4, 0, 0]} 
                    maxBarSize={60}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="h-[350px] w-full bg-slate-700/50 rounded-lg animate-pulse" />
            )}
          </div>
        </CardContent>
      </Card>
      
      <div className="grid gap-4 md:grid-cols-4 lg:grid-cols-5">
        {data.map((stage) => {
          const pct = totalValue > 0 ? ((stage.totalValue / totalValue) * 100).toFixed(1) : "0";
          return (
            <Card key={stage.stage} className="bg-slate-800 border-slate-700">
               <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-2">
                 <Badge variant="secondary" className="bg-slate-700 hover:bg-slate-600 text-slate-200 mb-1">
                   {stage.stage}
                 </Badge>
                 {stage.count > 0 ? (
                   <>
                     <div className="text-lg font-bold text-slate-100">{formatCurrency(stage.totalValue)}</div>
                     <div className="text-xs text-slate-400 font-medium">{stage.count} deal{stage.count !== 1 && 's'} · {pct}%</div>
                   </>
                 ) : (
                   <span className="text-sm font-medium text-slate-500 py-2">No deals</span>
                 )}
               </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  );
}
