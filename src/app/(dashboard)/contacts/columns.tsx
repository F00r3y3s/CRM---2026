"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Contact, Company, User } from "@prisma/client";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Edit, MoreHorizontal, Eye, Linkedin } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type ContactWithRelations = Contact & {
  company: Company | null;
  owner: User | null;
};

export const columns: ColumnDef<ContactWithRelations>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          (table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")) as any
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => {
      const contact = row.original;
      return (
        <div className="flex flex-col">
          <Link href={`/contacts/${contact.id}`} className="font-medium hover:underline text-primary">
            {contact.firstName} {contact.lastName}
          </Link>
          <span className="text-xs text-muted-foreground">{contact.email}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "company",
    header: "Company",
    cell: ({ row }) => {
      const company = row.original.company;
      return company ? (
        <Link href={`/companies/${company.id}`} className="hover:underline text-primary">
          {company.name}
        </Link>
      ) : (
        <span className="text-muted-foreground">-</span>
      );
    },
  },
  {
    accessorKey: "lifecycleStage",
    header: "Stage",
    cell: ({ row }) => {
      const stage = row.original.lifecycleStage;
      return <Badge variant="secondary">{stage}</Badge>;
    },
  },
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => row.original.title || "-",
  },
  {
    accessorKey: "location",
    header: "Location",
    cell: ({ row }) => row.original.location || "-",
  },
  {
    accessorKey: "owner",
    header: "Owner",
    cell: ({ row }) => {
      const owner = row.original.owner;
      return owner ? <span>{owner.name}</span> : <span className="text-muted-foreground">Unassigned</span>;
    },
  },
  {
    accessorKey: "linkedinUrl",
    header: "LinkedIn",
    cell: ({ row }) => {
      const url = row.original.linkedinUrl;
      return url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
          <Linkedin className="h-4 w-4" />
        </a>
      ) : (
        <span className="text-muted-foreground">-</span>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => format(new Date(row.original.createdAt), "MMM d, yyyy"),
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const contact = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            }
          />
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuItem
              render={
                <Link href={`/contacts/${contact.id}`} className="flex w-full items-center">
                  <Eye className="mr-2 h-4 w-4" />
                  View Contact
                </Link>
              }
            />
            <DropdownMenuItem
              render={
                <Link href={`/contacts/${contact.id}/edit`} className="flex w-full items-center">
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Contact
                </Link>
              }
            />
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
