"use client";

import { useEffect, useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import {
  Mail,
  Phone,
  Users,
  CheckSquare,
  FileText,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { TimelineItem } from "@/lib/services/timeline.service";
import type { ActivityType, ActivityDirection } from "@prisma/client";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getInitials(name?: string | null) {
  if (!name) return "?";
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function RelativeTime({ date }: { date: Date }) {
  return (
    <span className="text-xs text-slate-500 shrink-0">
      {formatDistanceToNow(date, { addSuffix: true })}
    </span>
  );
}

// Direction pill: INBOUND → Emerald, OUTBOUND → Indigo
function DirectionBadge({ direction }: { direction: ActivityDirection }) {
  if (direction === "NONE") return null;
  const isInbound = direction === "INBOUND";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold",
        isInbound
          ? "bg-emerald-500/20 text-emerald-400"
          : "bg-indigo-500/20 text-indigo-400"
      )}
    >
      {isInbound ? (
        <ArrowDownLeft className="h-3 w-3" />
      ) : (
        <ArrowUpRight className="h-3 w-3" />
      )}
      {isInbound ? "Inbound" : "Outbound"}
    </span>
  );
}

// Icon per ActivityType
function ActivityIcon({ type }: { type: ActivityType }) {
  const cls = "h-4 w-4";
  switch (type) {
    case "CALL":
      return <Phone className={cls} />;
    case "EMAIL":
      return <Mail className={cls} />;
    case "MEETING":
      return <Users className={cls} />;
    case "TASK":
      return <CheckSquare className={cls} />;
    default:
      return <FileText className={cls} />;
  }
}

// ---------------------------------------------------------------------------
// Individual node renderers
// ---------------------------------------------------------------------------

function EmailNode({ item }: { item: Extract<TimelineItem, { tag: "email" }> }) {
  const { data } = item;
  const isSent = data.status === "SENT";
  return (
    <div className="flex gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
        <Mail className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold truncate">{data.subject}</span>
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold",
                isSent
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-amber-500/20 text-amber-400"
              )}
            >
              <ArrowUpRight className="h-3 w-3" />
              {isSent ? "Sent" : "Approved"}
            </span>
          </div>
          <RelativeTime date={item.createdAt} />
        </div>
        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{data.body}</p>
        <p className="text-xs text-slate-500 mt-1">
          To: <span className="text-slate-400">{data.toEmail}</span>
          {data.author?.name && (
            <> · By <span className="text-slate-400">{data.author.name}</span></>
          )}
        </p>
      </div>
    </div>
  );
}

function ActivityNode({
  item,
}: {
  item: Extract<TimelineItem, { tag: "activity" }>;
}) {
  const { data } = item;
  return (
    <div className="flex gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-700/50 text-slate-400">
        <ActivityIcon type={data.type} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-slate-300 truncate">
              {data.subject}
            </span>
            <DirectionBadge direction={data.direction} />
          </div>
          <RelativeTime date={item.createdAt} />
        </div>
        {data.body && (
          <p className="text-xs text-slate-400 mt-1 line-clamp-2">{data.body}</p>
        )}
        {data.user?.name && (
          <p className="text-xs text-slate-500 mt-1">
            By <span className="text-slate-400">{data.user.name}</span>
          </p>
        )}
      </div>
    </div>
  );
}

function TaskNode({ item }: { item: Extract<TimelineItem, { tag: "task" }> }) {
  const { data } = item;
  
  const statusColors = {
    TODO: "bg-slate-500/20 text-slate-400",
    IN_PROGRESS: "bg-amber-500/20 text-amber-400",
    DONE: "bg-emerald-500/20 text-emerald-400"
  };

  return (
    <div className="flex gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-slate-300">
        <CheckSquare className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-slate-200">
              Task: {data.title}
            </span>
            <span className={cn("text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full", statusColors[data.status as keyof typeof statusColors])}>
              {data.status.replace("_", " ")}
            </span>
          </div>
          <RelativeTime date={item.createdAt} />
        </div>
        
        {data.description && (
          <p className="text-sm text-slate-400 mt-1 line-clamp-2">{data.description}</p>
        )}
        
        <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
          {data.dueDate && (
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {format(new Date(data.dueDate), "MMM d, yyyy")}
            </span>
          )}
          {data.assignee && (
            <span>
              Assigned to: <span className="text-slate-300">{data.assignee.name}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function NoteNode({ item }: { item: Extract<TimelineItem, { tag: "note" }> }) {
  const { data } = item;
  const initials = getInitials(data.user?.name);
  return (
    <div className="flex gap-3 group">
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarImage src={data.user?.image ?? undefined} />
        <AvatarFallback className="text-xs bg-slate-700 text-slate-300">
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <span className="text-sm font-medium text-slate-200">
            {data.user?.name ?? "Unknown"}
          </span>
          <RelativeTime date={item.createdAt} />
        </div>
        <p className="text-sm text-slate-300 mt-1 whitespace-pre-wrap break-words">
          {data.body}
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Skeleton placeholders (AC: 4)
// ---------------------------------------------------------------------------
function TimelineSkeleton() {
  return (
    <div className="space-y-6">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="h-8 w-8 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// TimelineNode wrapper — handles per-node "isNew" soft-pulse (AC: 3)
// ---------------------------------------------------------------------------
function TimelineNode({
  item,
  isNew,
}: {
  item: TimelineItem;
  isNew: boolean;
}) {
  const [highlighted, setHighlighted] = useState(isNew);

  useEffect(() => {
    if (!isNew) return;
    setHighlighted(true);
    const timer = setTimeout(() => setHighlighted(false), 2500);
    return () => clearTimeout(timer);
  }, [isNew]);

  return (
    <li
      className={cn(
        "relative py-4 px-3 rounded-lg transition-all duration-300",
        highlighted && "ring-2 ring-indigo-500/40 animate-pulse bg-indigo-500/5"
      )}
    >
      {item.tag === "email" && <EmailNode item={item} />}
      {item.tag === "activity" && <ActivityNode item={item} />}
      {item.tag === "task" && <TaskNode item={item} />}
      {item.tag === "note" && <NoteNode item={item} />}
    </li>
  );
}

// ---------------------------------------------------------------------------
// Public component
// ---------------------------------------------------------------------------
interface TimelineActivityBlockProps {
  entityType: "Contact" | "Deal";
  entityId: string;
  initialItems: TimelineItem[];
  /** Mark the most-recently-added item as "new" to trigger soft-pulse. */
  newItemId?: string;
  loading?: boolean;
}

export function TimelineActivityBlock({
  initialItems,
  newItemId,
  loading = false,
}: TimelineActivityBlockProps) {
  if (loading) return <TimelineSkeleton />;

  if (initialItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <FileText className="h-10 w-10 text-slate-600 mb-3" />
        <p className="text-sm text-slate-500">No activity yet.</p>
        <p className="text-xs text-slate-600 mt-1">
          Notes, emails, and activities will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Vertical connector line */}
      <div
        aria-hidden
        className="absolute left-7 top-4 bottom-4 w-px bg-border"
      />
      <ul className="space-y-1">
        {initialItems.map((item) => {
          // Derive a stable key from tag + id
          const key =
            item.tag === "activity"
              ? `activity-${item.data.id}`
              : item.tag === "task"
              ? `task-${item.data.id}`
              : item.tag === "note"
              ? `note-${item.data.id}`
              : `email-${item.data.id}`;

          const isNew = newItemId
            ? item.data.id === newItemId
            : false;

          return <TimelineNode key={key} item={item} isNew={isNew} />;
        })}
      </ul>
    </div>
  );
}
