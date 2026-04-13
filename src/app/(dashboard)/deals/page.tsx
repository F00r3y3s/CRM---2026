import { getPipelines, getDeals } from "@/app/actions/deals";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Plus, LayoutGrid, List } from "lucide-react";
import Link from "next/link";
import { KanbanBoard } from "@/components/deals/kanban-board";
import { DealsTable } from "@/components/deals/deals-table";
import { PipelineSelector } from "@/components/deals/pipeline-selector";
import { cn } from "@/lib/utils";

interface DealsPageProps {
  searchParams: Promise<{ pipeline?: string, view?: string }>;
}

export default async function DealsPage({ searchParams }: DealsPageProps) {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const params = await searchParams;
  let pipelines: any[] = [];
  try {
    pipelines = await getPipelines(session.user.tenantId);
  } catch (error) {
    console.error("[DealsPage] Failed to fetch pipelines:", error);
  }

  if (!pipelines || pipelines.length === 0) {
    return (
      <div className="h-full flex flex-col space-y-4">
        <PageHeader 
          title="Deals" 
          description="Track opportunities through your pipeline."
        />
        <div className="flex-1 flex items-center justify-center border-2 border-dashed rounded-lg">
          <div className="text-center">
            <h3 className="text-lg font-medium">No pipelines configured</h3>
            <p className="text-muted-foreground">Please set up your sales pipelines in settings.</p>
            <Button variant="outline" className="mt-4" render={<Link href="/settings/pipelines" />}>
              Configure Pipelines
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const selectedPipelineId = params.pipeline || pipelines.find((p: any) => p.isDefault)?.id || pipelines[0].id;
  const activePipeline = pipelines.find((p: any) => p.id === selectedPipelineId) || pipelines[0];
  
  let deals: any[] = [];
  try {
    deals = await getDeals(session.user.tenantId, activePipeline.id);
  } catch (error) {
    console.error("[DealsPage] Failed to fetch deals:", error);
  }

  const viewMode = params.view === "table" ? "table" : "kanban";

  return (
    <div className="h-full flex flex-col space-y-4">
      <PageHeader 
        title="Deals" 
        description="Track opportunities through your pipeline."
        action={
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-muted/50 rounded-md p-1 border">
              <Button 
                variant={viewMode === "kanban" ? "secondary" : "ghost"} 
                size="sm" 
                className="h-8 px-2"
                render={<Link href={`/deals?pipeline=${selectedPipelineId}&view=kanban`} scroll={false} />}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button 
                variant={viewMode === "table" ? "secondary" : "ghost"} 
                size="sm" 
                className="h-8 px-2"
                render={<Link href={`/deals?pipeline=${selectedPipelineId}&view=table`} scroll={false} />}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
            <Button render={<Link href="/deals/new" />}>
              <Plus className="mr-2 h-4 w-4" /> Add Deal
            </Button>
          </div>
        }
      />

      {pipelines.length > 1 && (
        <PipelineSelector 
          pipelines={pipelines.map((p: any) => ({ id: p.id, name: p.name, isDefault: p.isDefault }))} 
          currentPipelineId={activePipeline.id} 
        />
      )}
      
      {viewMode === "table" ? (
        <DealsTable initialDeals={deals} stages={activePipeline.stages} />
      ) : (
        <KanbanBoard 
          initialDeals={deals} 
          stages={activePipeline.stages} 
        />
      )}
    </div>
  );
}
