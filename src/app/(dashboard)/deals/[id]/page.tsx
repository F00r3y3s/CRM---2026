import { getDeal } from "@/app/actions/deals";
import { auth } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NoteForm } from "@/components/shared/note-form";
import { NotesList } from "@/components/shared/notes-list";
import { Edit, DollarSign, Calendar, User, Building2 } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { DealEditableField } from "@/components/deals/deal-editable-field";
import { TimelineActivityBlock } from "@/components/crm/timeline-activity-block";
import { TimelineService } from "@/lib/services/timeline.service";

export default async function DealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.tenantId || !session?.user?.id) redirect("/login");

  const resolvedParams = await params;
  const deal = await getDeal(resolvedParams.id, session.user.tenantId);
  if (!deal) return notFound();

  const timelineItems = await TimelineService.getUnifiedTimeline(
    session.user.tenantId,
    "Deal",
    resolvedParams.id
  );

  const currentStageIndex = deal.pipeline?.stages.findIndex((s: any) => s.id === deal.stageId) ?? -1;

  return (
    <div className="h-full flex flex-col space-y-6">
      {/* Deal Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="text-2xl font-bold">
              <DealEditableField 
                dealId={deal.id} tenantId={session.user.tenantId} userId={session.user.id} 
                field="title" initialValue={deal.title} className="text-2xl font-bold"
              />
            </div>
            <Badge variant={deal.status === "WON" ? "default" : deal.status === "LOST" ? "destructive" : "secondary"}>
              {deal.status}
            </Badge>
          </div>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <DollarSign className="h-4 w-4" />
              <div className="font-semibold text-foreground text-lg flex items-center gap-1">
                <span className="text-muted-foreground text-sm flex items-center h-full pt-1">{deal.currency}</span>
                <DealEditableField 
                  dealId={deal.id} tenantId={session.user.tenantId} userId={session.user.id} 
                  field="value" initialValue={deal.value} type="number" className="text-lg font-semibold w-32"
                />
              </div>
            </div>
            {deal.expectedClose && (
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Close: {format(new Date(deal.expectedClose), "MMM d, yyyy")}
              </div>
            )}
          </div>
        </div>
        <Button variant="outline" size="sm">
          <Edit className="mr-2 h-4 w-4" /> Edit
        </Button>
      </div>

      {/* Stage Progress */}
      {deal.pipeline && (
        <div className="flex items-center gap-1 overflow-x-auto py-2">
          {deal.pipeline.stages.map((stage: any, index: number) => (
            <div
              key={stage.id}
              className={`flex-1 h-2 rounded-full transition-colors ${
                index <= currentStageIndex ? "bg-primary" : "bg-muted"
              }`}
              title={stage.name}
            />
          ))}
        </div>
      )}
      {deal.stage && (
        <p className="text-sm text-muted-foreground -mt-4">
          Stage: <span className="font-medium text-foreground">{deal.stage.name}</span>
          {deal.stage.probability !== undefined && ` (${deal.stage.probability}% probability)`}
        </p>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-sm">Deal Info</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              {deal.contact && (
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <Link href={`/contacts/${deal.contact.id}`} className="text-primary hover:underline">
                    {deal.contact.firstName} {deal.contact.lastName}
                  </Link>
                </div>
              )}
              {deal.company && (
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <Link href={`/companies/${deal.company.id}`} className="text-primary hover:underline">
                    {deal.company.name}
                  </Link>
                </div>
              )}
              {deal.owner && (
                <div className="text-muted-foreground">
                  <span className="font-medium">Owner:</span> {deal.owner.name}
                </div>
              )}
              {deal.pipeline && (
                <div className="text-muted-foreground">
                  <span className="font-medium">Pipeline:</span> {deal.pipeline.name}
                </div>
              )}
            </CardContent>
          </Card>

          {deal.tagAssociations && deal.tagAssociations.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-sm">Tags</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-1.5">
                {deal.tagAssociations.map((ta: any) => (
                  <Badge key={ta.id} variant="secondary" style={ta.tag.color ? { backgroundColor: ta.tag.color + "20", color: ta.tag.color } : undefined}>
                    {ta.tag.name}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Content Tabs */}
        <div className="md:col-span-2">
          <Tabs defaultValue="timeline" className="space-y-4">
            <TabsList>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
              <TabsTrigger value="notes">Add Note</TabsTrigger>
            </TabsList>

            <TabsContent value="timeline">
              <Card>
                <CardContent className="pt-6">
                  <TimelineActivityBlock
                    entityType="Deal"
                    entityId={resolvedParams.id}
                    initialItems={timelineItems}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notes">
              <Card>
                <CardContent className="pt-6 space-y-6">
                  <NoteForm dealId={deal.id} />
                  <NotesList notes={deal.notes || []} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
