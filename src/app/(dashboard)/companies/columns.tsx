"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Company } from "@prisma/client";
import { format } from "date-fns";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Edit, MoreHorizontal, Eye } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const columns: ColumnDef<Company>[] = [
  {
    accessorKey: "name",
    header: "Company Name",
    cell: ({ row }) => {
      const company = row.original;
      return (
        <div className="flex flex-col">
          <Link href={`/companies/${company.id}`} className="font-medium hover:underline text-primary">
            {company.name}
          </Link>
          {company.domain && (
            <span className="text-xs text-muted-foreground">{company.domain}</span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "industry",
    header: "Industry",
    cell: ({ row }) => row.original.industry || "-",
  },
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => row.original.type || "-",
  },
  {
    accessorKey: "size",
    header: "Size",
    cell: ({ row }) => row.original.size || "-",
  },
  {
    accessorKey: "headquarters",
    header: "Headquarters",
    cell: ({ row }) => row.original.headquarters || "-",
  },
  {
    accessorKey: "createdAt",
    header: "Added",
    cell: ({ row }) => format(new Date(row.original.createdAt), "MMM d, yyyy"),
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const company = row.original;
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
                <Link href={`/companies/${company.id}`} className="flex w-full items-center">
                  <Eye className="mr-2 h-4 w-4" />
                  View Company
                </Link>
              }
            />
            <DropdownMenuItem
              render={
                <Link href={`/companies/${company.id}/edit`} className="flex w-full items-center">
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Company
                </Link>
              }
            />
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
