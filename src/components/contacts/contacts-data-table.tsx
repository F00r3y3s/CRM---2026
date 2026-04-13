"use client";

import { useState, useTransition } from "react";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { bulkEnrichContactsAction } from "@/app/actions/enrichment";
import { toast } from "sonner";
import { ColumnDef } from "@tanstack/react-table";

import { useRouter, useSearchParams } from "next/navigation";

interface ContactsDataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  tenantId: string;
  pageCount: number;
  pageIndex: number;
}

export function ContactsDataTable<TData extends { id: string }, TValue>({
  columns,
  data,
  tenantId,
  pageCount,
  pageIndex,
}: ContactsDataTableProps<TData, TValue>) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedRows, setSelectedRows] = useState<TData[]>([]);
  const [isPending, startTransition] = useTransition();

  const handlePageChange = (index: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", (index + 1).toString());
    router.push(`?${params.toString()}`);
  };

  const handleBulkEnrich = () => {
    if (selectedRows.length === 0) return;
    
    startTransition(async () => {
      const contactIds = selectedRows.map(row => row.id);
      toast.info(`Starting enrichment for ${contactIds.length} contacts...`);
      
      const res = await bulkEnrichContactsAction(tenantId, contactIds);
      if (res.success) {
        toast.success(`Successfully queued ${res.count} contacts for enrichment.`);
      } else {
        toast.error(res.error || "Bulk enrichment failed.");
      }
    });
  };

  const toolbar = selectedRows.length > 0 ? (
    <div className="bg-muted/50 p-2 rounded-md flex items-center justify-between border">
      <span className="text-sm font-medium ml-2">
        {selectedRows.length} contact{selectedRows.length > 1 ? 's' : ''} selected
      </span>
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={handleBulkEnrich} disabled={isPending}>
          <Sparkles className="h-4 w-4 mr-2" /> Bulk Enrich
        </Button>
      </div>
    </div>
  ) : null;

  return (
    <DataTable
      columns={columns}
      data={data}
      toolbar={toolbar}
      onRowSelectionChange={setSelectedRows}
      pageCount={pageCount}
      pageIndex={pageIndex}
      onPageChange={handlePageChange}
    />
  );
}
