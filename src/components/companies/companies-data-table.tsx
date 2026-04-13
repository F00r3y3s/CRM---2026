"use client";

import { DataTable } from "@/components/ui/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { useRouter, useSearchParams } from "next/navigation";

interface CompaniesDataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  pageCount: number;
  pageIndex: number;
}

export function CompaniesDataTable<TData, TValue>({
  columns,
  data,
  pageCount,
  pageIndex,
}: CompaniesDataTableProps<TData, TValue>) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handlePageChange = (index: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", (index + 1).toString());
    router.push(`?${params.toString()}`);
  };

  return (
    <DataTable
      columns={columns}
      data={data}
      pageCount={pageCount}
      pageIndex={pageIndex}
      onPageChange={handlePageChange}
    />
  );
}
