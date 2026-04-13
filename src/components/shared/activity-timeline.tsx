"use client";

import { Activity, User, Contact, Deal } from "@prisma/client";
import { Phone, Mail, Calendar, CheckSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";

type ActivityWithRelations = Activity & {
  user: User | null;
  contact?: Contact | null;
  deal?: Deal | null;
};

interface ActivityTimelineProps {
  activities: ActivityWithRelations[];
}

const ACTIVITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  CALL: Phone,
  EMAIL: Mail,
  MEETING: Calendar,
  TASK: CheckSquare,
};

const ACTIVITY_COLORS: Record<string, string> = {
  CALL: "text-blue-500 bg-blue-500/10",
  EMAIL: "text-green-500 bg-green-500/10",
  MEETING: "text-purple-500 bg-purple-500/10",
  TASK: "text-orange-500 bg-orange-500/10",
};

export function ActivityTimeline({ activities }: ActivityTimelineProps) {
  if (activities.length === 0) {
    return (
      <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
        No activities yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {activities.map((activity) => {
        const Icon = ACTIVITY_ICONS[activity.type] || CheckSquare;
        const colorClass = ACTIVITY_COLORS[activity.type] || "text-gray-500 bg-gray-500/10";

        return (
          <div key={activity.id} className="flex gap-3 items-start">
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${colorClass}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">{activity.subject}</span>
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(activity.date), { addSuffix: true })}
                </span>
              </div>
              {activity.body && (
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{activity.body}</p>
              )}
              <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                {activity.user && (
                  <div className="flex items-center gap-1">
                    <Avatar className="h-4 w-4">
                      <AvatarFallback className="text-[8px]">
                        {activity.user.name?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <span>{activity.user.name}</span>
                  </div>
                )}
                {activity.contact && (
                  <Link href={`/contacts/${activity.contact.id}`} className="hover:underline text-primary">
                    {activity.contact.firstName} {activity.contact.lastName}
                  </Link>
                )}
                {activity.deal && (
                  <Link href={`/deals/${activity.deal.id}`} className="hover:underline text-primary">
                    {activity.deal.title}
                  </Link>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
