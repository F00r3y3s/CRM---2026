"use client";

import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { PipelineStage, Deal, Company, Contact } from "@prisma/client";
import { updateDealStage } from "@/app/actions/deals";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { PriorityBadge } from "@/components/crm/PriorityBadge";

type DealWithRelations = Deal & {
  company: Company | null;
  contact: Contact | null;
};

interface KanbanBoardProps {
  initialDeals: DealWithRelations[];
  stages: PipelineStage[];
}

export function KanbanBoard({ initialDeals, stages }: KanbanBoardProps) {
  const [deals, setDeals] = useState<DealWithRelations[]>(initialDeals);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const dealId = draggableId;
    const newStageId = destination.droppableId;

    // Optimistic update
    setDeals(current => 
      current.map(deal => 
        deal.id === dealId ? { ...deal, stageId: newStageId } : deal
      )
    );

    try {
      await updateDealStage(dealId, newStageId);
    } catch (e) {
      console.error(e);
      // Revert on failure
      setDeals(initialDeals); 
    }
  };

  if (!isMounted) return null;

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex h-full gap-4 overflow-x-auto pb-4">
        {stages.map((stage) => {
          const stageDeals = deals.filter(d => d.stageId === stage.id);
          const stageTotal = stageDeals.reduce((sum, d) => sum + d.value, 0);

          return (
            <div key={stage.id} className="flex-shrink-0 w-80 flex flex-col bg-muted/30 rounded-lg border">
              <div className="p-3 border-b bg-muted/50 rounded-t-lg">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-sm">{stage.name}</h3>
                  <span className="text-xs text-muted-foreground font-medium">{stageDeals.length} deals</span>
                </div>
                <div className="text-sm font-semibold mt-1 text-muted-foreground">
                  ${stageTotal.toLocaleString()}
                </div>
              </div>
              
              <Droppable droppableId={stage.id}>
                {(provided, snapshot) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className={cn(
                      "flex-1 p-2 space-y-2 min-h-[150px] transition-colors",
                      snapshot.isDraggingOver && "bg-muted/50"
                    )}
                  >
                    {stageDeals.map((deal, index) => (
                      <Draggable key={deal.id} draggableId={deal.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            style={provided.draggableProps.style}
                          >
                            <Card className={cn(
                              "shadow-sm transition-shadow hover:shadow-md cursor-grab active:cursor-grabbing",
                              snapshot.isDragging && "shadow-lg ring-1 ring-primary"
                            )}>
                              <CardContent className="p-3">
                                <Link href={`/deals/${deal.id}`} className="font-medium text-sm hover:underline line-clamp-2 mb-2">
                                  {deal.title}
                                </Link>
                                <div className="text-sm font-semibold mb-2">
                                  ${deal.value.toLocaleString()}
                                </div>
                                <div className="flex items-center justify-between mt-2">
                                  <div className="text-xs text-muted-foreground truncate max-w-[120px]">
                                    {deal.company?.name || (deal.contact ? `${deal.contact.firstName} ${deal.contact.lastName}` : "No contact")}
                                  </div>
                                  {deal.priorityScore !== undefined && (
                                    <PriorityBadge score={deal.priorityScore} />
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}
