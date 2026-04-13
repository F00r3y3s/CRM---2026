import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface LeadScoreWidgetProps {
  score: number;
  maxScore?: number;
}

function getScoreLabel(score: number): { label: string; color: string } {
  if (score >= 80) return { label: "Hot", color: "bg-red-500" };
  if (score >= 60) return { label: "Warm", color: "bg-orange-500" };
  if (score >= 40) return { label: "Neutral", color: "bg-yellow-500" };
  if (score >= 20) return { label: "Cool", color: "bg-blue-400" };
  return { label: "Cold", color: "bg-slate-400" };
}

export function LeadScoreWidget({ score, maxScore = 100 }: LeadScoreWidgetProps) {
  const { label, color } = getScoreLabel(score);
  const pct = Math.min(Math.round((score / maxScore) * 100), 100);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center justify-between">
          Lead Score
          <Badge
            className={`${color} text-white text-[10px] px-1.5 py-0`}
          >
            {label}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-end gap-2 mb-3">
          <span className="text-3xl font-bold">{score}</span>
          <span className="text-sm text-muted-foreground mb-1">/ {maxScore}</span>
        </div>

        {/* Score bar */}
        <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
          <div
            className={`h-2.5 rounded-full transition-all duration-500 ${color}`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-3 grid grid-cols-5 gap-1">
          {["Profile", "Company", "Title", "Activity", "Recency"].map((cat, i) => (
            <div key={cat} className="text-center">
              <div className="text-[10px] text-muted-foreground leading-tight">{cat}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
