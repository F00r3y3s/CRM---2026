"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { DataTable } from "@/components/ui/data-table";
import { columns, LeadRow } from "./columns";
import { Button } from "@/components/ui/button";
import { claimLead, updateLead } from "@/app/actions/leads";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { X, UserPlus, CheckCircle, ArrowRightLeft } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export function LeadsClient({ data, currentUserId }: { data: LeadRow[], currentUserId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  
  const leadId = searchParams.get("leadId");
  
  const [optimisticLeads, addOptimisticLead] = useOptimistic(
    data,
    (state, updatedLead: LeadRow) => state.map((l) => l.id === updatedLead.id ? updatedLead : l)
  );

  const selectedLead = optimisticLeads.find(l => l.id === leadId);

  const handleRowClick = (lead: LeadRow) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("leadId", lead.id);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleClose = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("leadId");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleClaim = (lead: LeadRow) => {
    startTransition(async () => {
      addOptimisticLead({ ...lead, ownerId: currentUserId, owner: { ...lead.owner, id: currentUserId, name: "You" } as any });
      try {
        await claimLead(lead.id);
        toast.success("Lead claimed successfully");
      } catch (e) {
        toast.error("Failed to claim lead");
      }
    });
  };

  const handleStatusChange = (lead: LeadRow, status: any) => {
    startTransition(async () => {
      addOptimisticLead({ ...lead, status });
      try {
        await updateLead(lead.id, { status });
        toast.success("Status updated");
      } catch (e) {
        toast.error("Failed to update status");
      }
    });
  };

  return (
    <div className="flex flex-col md:flex-row h-[70vh] overflow-hidden border rounded-md">
      <div className={`flex-1 overflow-auto transition-all duration-300 ease-in-out ${selectedLead ? 'md:w-[60%] border-r md:flex-none' : 'w-full'}`}>
        <div className="p-4">
          <DataTable columns={columns} data={optimisticLeads} onRowClick={handleRowClick} />
        </div>
      </div>
      
      {selectedLead && (
        <div className="w-full md:w-[40%] bg-muted/10 overflow-auto flex flex-col transition-all duration-300 ease-in-out border-t md:border-t-0 p-6 shadow-[-10px_0_15px_-10px_rgba(0,0,0,0.05)]">
          <div className="flex justify-between items-start mb-6">
            <div>
               <h2 className="text-xl font-semibold tracking-tight">Lead #{selectedLead.id.slice(-6).toUpperCase()}</h2>
               <p className="text-sm text-muted-foreground">Generated on {format(new Date(selectedLead.createdAt), "MMM d, yyyy")}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-6 flex-1">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase">Status</span>
                <div className="mt-1">
                  <Select 
                    value={selectedLead.status} 
                    onValueChange={(val) => handleStatusChange(selectedLead, val)}
                  >
                    <SelectTrigger className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NEW">New</SelectItem>
                      <SelectItem value="CONTACTED">Contacted</SelectItem>
                      <SelectItem value="QUALIFIED">Qualified</SelectItem>
                      <SelectItem value="UNQUALIFIED">Unqualified</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase">Score</span>
                <div className="mt-2 font-medium">{selectedLead.score}</div>
              </div>
            </div>
            
            <Separator />
            
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">Ownership</h3>
              {selectedLead.ownerId ? (
                <div className="flex items-center space-x-2 bg-card p-3 rounded-lg border">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{selectedLead.owner?.name}</p>
                    <p className="text-xs text-muted-foreground">Owned Lead</p>
                  </div>
                  {selectedLead.ownerId === currentUserId ? (
                    <Badge variant="outline" className="text-green-600 bg-green-50">Assigned</Badge>
                  ) : null}
                </div>
              ) : (
                <div className="flex items-center space-x-2 bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg border border-yellow-200 dark:border-yellow-900">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">Unassigned Lead</p>
                    <p className="text-xs text-yellow-600/80 mt-1">This lead is in the shared pool.</p>
                  </div>
                  <Button size="sm" onClick={() => handleClaim(selectedLead)}>
                    <UserPlus className="mr-2 h-4 w-4" /> Claim Lead
                  </Button>
                </div>
              )}
            </div>

            <Separator />
            
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">Attributes</h3>
              <div className="bg-card rounded-lg border p-3 grid grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-semibold text-muted-foreground mb-1 uppercase">Source</span>
                  <span className="text-sm">{selectedLead.source || "None"}</span>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-muted-foreground mb-1 uppercase">Contacted</span>
                  <span className="text-sm">{selectedLead.contactId ? "Linked" : "No"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
