"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Activity, User, Contact, Deal } from "@prisma/client";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Phone, Mail, Calendar, CheckSquare } from "lucide-react";
import Link from "next/link";

type ActivityRow = Activity & {
  user: User | null;
  contact: Contact | null;
  deal: Deal | null;
};

const ACTIVITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  CALL: Phone,
  EMAIL: Mail,
  MEETING: Calendar,
  TASK: CheckSquare,
};

const ACTIVITY_COLORS: Record<string, string> = {
  CALL: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  EMAIL: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  MEETING: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  TASK: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
};

export const columns: ColumnDef<ActivityRow>[] = [
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => {
      const type = row.original.type;
      const Icon = ACTIVITY_ICONS[type] || CheckSquare;
      return (
        <Badge variant="secondary" className={ACTIVITY_COLORS[type] || ""}>
          <Icon className="mr-1 h-3 w-3" /> {type}
        </Badge>
      );
    },
  },
  {
    accessorKey: "subject",
    header: "Subject",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.subject}</span>
    ),
  },
  {
    accessorKey: "contact",
    header: "Contact",
    cell: ({ row }) => {
      const contact = row.original.contact;
      if (!contact) return <span className="text-muted-foreground">—</span>;
      return (
        <Link href={`/contacts/${contact.id}`} className="text-primary hover:underline">
          {contact.firstName} {contact.lastName}
        </Link>
      );
    },
  },
  {
    accessorKey: "deal",
    header: "Deal",
    cell: ({ row }) => {
      const deal = row.original.deal;
      if (!deal) return <span className="text-muted-foreground">—</span>;
      return (
        <Link href={`/deals/${deal.id}`} className="text-primary hover:underline">
          {deal.title}
        </Link>
      );
    },
  },
  {
    accessorKey: "user",
    header: "User",
    cell: ({ row }) => row.original.user?.name || "—",
  },
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => format(new Date(row.original.date), "MMM d, yyyy h:mm a"),
  },
];
