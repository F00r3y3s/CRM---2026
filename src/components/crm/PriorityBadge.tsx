import React from "react";

interface PriorityBadgeProps {
  score: number;
  className?: string;
}

export function PriorityBadge({ score, className = "" }: PriorityBadgeProps) {
  let badgeClasses = "px-2 py-0.5 rounded-full text-xs font-semibold border";
  let label = "Low";

  if (score >= 75) {
    badgeClasses += " bg-red-500/20 text-red-500 border-red-500/30";
    label = "High";
  } else if (score >= 40) {
    badgeClasses += " bg-amber-500/20 text-amber-500 border-amber-500/30";
    label = "Medium";
  } else {
    badgeClasses += " bg-emerald-500/20 text-emerald-500 border-emerald-500/30";
    label = "Low";
  }

  return (
    <span className={`${badgeClasses} ${className}`} title={`Priority Score: ${score}`}>
      {label}
    </span>
  );
}
