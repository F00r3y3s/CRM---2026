"use client";

import { ColumnDef } from "@tanstack/react-table";
import { AuditLog, User } from "@prisma/client";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

type AuditRow = AuditLog & { user: User | null };

const ACTION_COLORS: Record<string, string> = {
  CREATE: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  UPDATE: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  DELETE: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
};

export const columns: ColumnDef<AuditRow>[] = [
  {
    accessorKey: "createdAt",
    header: "Timestamp",
    cell: ({ row }) => format(new Date(row.original.createdAt), "MMM d, yyyy h:mm a"),
  },
  {
    accessorKey: "user",
    header: "User",
    cell: ({ row }) => row.original.user?.name || "System",
  },
  {
    accessorKey: "entityType",
    header: "Entity",
    cell: ({ row }) => (
      <Badge variant="outline">{row.original.entityType}</Badge>
    ),
  },
  {
    accessorKey: "action",
    header: "Action",
    cell: ({ row }) => (
      <Badge variant="secondary" className={ACTION_COLORS[row.original.action] || ""}>
        {row.original.action}
      </Badge>
    ),
  },
  {
    accessorKey: "entityId",
    header: "Entity ID",
    cell: ({ row }) => (
      <span className="text-xs text-muted-foreground font-mono">
        {row.original.entityId.slice(0, 8)}...
      </span>
    ),
  },
];
