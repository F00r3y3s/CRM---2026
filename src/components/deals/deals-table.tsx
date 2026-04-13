"use client";

import { useState } from "react";
import { Deal, Company, Contact, PipelineStage } from "@prisma/client";
import Link from "next/link";
import { PriorityBadge } from "@/components/crm/PriorityBadge";
import { ArrowDownAZ, ArrowUpZA } from "lucide-react";

type DealWithRelations = Deal & {
  company: Company | null;
  contact: Contact | null;
};

interface DealsTableProps {
  initialDeals: DealWithRelations[];
  stages: PipelineStage[];
}

export function DealsTable({ initialDeals, stages }: DealsTableProps) {
  const [deals, setDeals] = useState<DealWithRelations[]>(initialDeals);
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  const toggleSort = () => {
    const asc = !sortAsc;
    setSortAsc(asc);
    
    const sorted = [...deals].sort((a, b) => {
      const scoreA = a.priorityScore || 0;
      const scoreB = b.priorityScore || 0;
      return asc ? scoreA - scoreB : scoreB - scoreA;
    });
    
    setDeals(sorted);
  };

  const getStageName = (stageId: string) => {
    return stages.find(s => s.id === stageId)?.name || "Unknown";
  };

  return (
    <div className="border rounded-md mt-4 overflow-hidden bg-background">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
            <tr>
              <th className="px-4 py-3 font-medium">Deal Name</th>
              <th className="px-4 py-3 font-medium">Stage</th>
              <th className="px-4 py-3 font-medium cursor-pointer flex items-center hover:text-foreground transition-colors" onClick={toggleSort}>
                Priority Score
                {sortAsc ? <ArrowUpZA className="ml-1 h-3 w-3" /> : <ArrowDownAZ className="ml-1 h-3 w-3" />}
              </th>
              <th className="px-4 py-3 font-medium">Value</th>
              <th className="px-4 py-3 font-medium">Contact/Company</th>
            </tr>
          </thead>
          <tbody>
            {deals.map(deal => (
              <tr key={deal.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium">
                  <Link href={`/deals/${deal.id}`} className="hover:underline">
                    {deal.title}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span className="bg-muted px-2 py-1 rounded-md text-xs">{getStageName(deal.stageId)}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <PriorityBadge score={deal.priorityScore || 0} />
                    <span className="text-xs text-muted-foreground">({deal.priorityScore || 0})</span>
                  </div>
                </td>
                <td className="px-4 py-3 font-medium">
                  ${deal.value.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {deal.company?.name || (deal.contact ? `${deal.contact.firstName} ${deal.contact.lastName}` : "No contact")}
                </td>
              </tr>
            ))}
            {deals.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  No deals found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
