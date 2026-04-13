"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Lead, User, Contact } from "@prisma/client";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRightLeft } from "lucide-react";
import Link from "next/link";
import { convertLeadToContact } from "@/app/actions/leads";
import { useRouter } from "next/navigation";

export type LeadRow = Lead & {
  contact: Contact | null;
  owner: User | null;
};

const STATUS_COLORS: Record<string, string> = {
  NEW: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  CONTACTED: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  QUALIFIED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  UNQUALIFIED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
};

function ConvertButton({ leadId }: { leadId: string }) {
  const router = useRouter();
  
  const handleConvert = async () => {
    if (!confirm("Convert this lead to a contact?")) return;
    try {
      await convertLeadToContact(leadId);
      router.refresh();
    } catch (e) {
      console.error("Failed to convert:", e);
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={handleConvert}>
      <ArrowRightLeft className="mr-1 h-3 w-3" /> Convert
    </Button>
  );
}

export const columns: ColumnDef<LeadRow>[] = [
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant="secondary" className={STATUS_COLORS[row.original.status] || ""}>
        {row.original.status}
      </Badge>
    ),
  },
  {
    accessorKey: "source",
    header: "Source",
    cell: ({ row }) => row.original.source || "—",
  },
  {
    accessorKey: "score",
    header: "Score",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.score}</span>
    ),
  },
  {
    accessorKey: "contact",
    header: "Linked Contact",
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
    accessorKey: "owner",
    header: "Owner",
    cell: ({ row }) => row.original.owner?.name || "—",
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => format(new Date(row.original.createdAt), "MMM d, yyyy"),
  },
  {
    id: "actions",
    cell: ({ row }) => {
      if (row.original.status === "QUALIFIED") return null;
      return <ConvertButton leadId={row.original.id} />;
    },
  },
];
