import { Activity, User, Contact, Deal } from "@prisma/client";
import { Phone, Mail, Calendar, CheckSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

type RecentActivity = Activity & {
  user: User | null;
  contact: Contact | null;
  deal: Deal | null;
};

interface RecentActivityFeedProps {
  activities: RecentActivity[];
}

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  CALL: Phone,
  EMAIL: Mail,
  MEETING: Calendar,
  TASK: CheckSquare,
};

export function RecentActivityFeed({ activities }: RecentActivityFeedProps) {
  if (activities.length === 0) {
    return <p className="text-sm text-muted-foreground text-center py-4">No recent activity.</p>;
  }

  return (
    <div className="space-y-3">
      {activities.map((a) => {
        const Icon = ICONS[a.type] || CheckSquare;
        return (
          <div key={a.id} className="flex items-start gap-3 text-sm">
            <div className="flex-shrink-0 w-7 h-7 rounded-full bg-muted flex items-center justify-center mt-0.5">
              <Icon className="h-3.5 w-3.5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{a.subject}</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {a.user?.name && <span>{a.user.name}</span>}
                {a.contact && (
                  <>
                    <span>·</span>
                    <Link href={`/contacts/${a.contact.id}`} className="hover:underline text-primary">
                      {a.contact.firstName} {a.contact.lastName}
                    </Link>
                  </>
                )}
                <span>·</span>
                <span>{formatDistanceToNow(new Date(a.date), { addSuffix: true })}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
