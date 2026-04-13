"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import {
  getUnreadNotificationsAction,
  markNotificationsReadAction,
} from "@/app/actions/notifications";
import type { InAppNotification } from "@prisma/client";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function NotificationBell() {
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const res = await getUnreadNotificationsAction();
      if (res.success && res.data) {
        setNotifications(res.data);
      }
    }
    load();
  }, []);

  const handleOpenChange = async (open: boolean) => {
    setIsOpen(open);
    if (open && notifications.length > 0) {
      const res = await markNotificationsReadAction();
      if (res.success) {
        // Optimistically clear the unread count while keeping items in list
        // so the user can still see them during this session.
        setTimeout(() => setNotifications([]), 5000);
      }
    }
  };

  const getNotificationLink = (n: InAppNotification) => {
    if (!n.relatedEntityType || !n.relatedEntityId) return "#";
    return `/${n.relatedEntityType.toLowerCase()}s/${n.relatedEntityId}`;
  };

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full relative">
            <Bell className="h-4 w-4" />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 flex items-center justify-center bg-rose-500 text-white text-[10px] font-bold rounded-full w-4 h-4">
                {notifications.length > 9 ? "9+" : notifications.length}
              </span>
            )}
            <span className="sr-only">Notifications</span>
          </Button>
        }
      />
      <PopoverContent align="end" className="w-80 p-0 shadow-xl bg-slate-900 border-slate-800">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
          <h4 className="text-sm font-semibold text-slate-100">Notifications</h4>
        </div>
        <div className="max-h-[300px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-sm text-slate-500">
              No new notifications
            </div>
          ) : (
            <div className="flex flex-col">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="flex flex-col gap-1 p-4 border-b border-slate-800/50 hover:bg-slate-800 transition-colors last:border-0 cursor-pointer"
                  onClick={() => {
                    setIsOpen(false);
                    router.push(getNotificationLink(n));
                  }}
                >
                  <p className="text-sm text-slate-300 leading-snug">{n.message}</p>
                  <span className="text-xs text-slate-500">
                    {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
