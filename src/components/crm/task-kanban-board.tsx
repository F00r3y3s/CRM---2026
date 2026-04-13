"use client";

import { useState, useOptimistic, useTransition, useEffect } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import type { Task, TaskStatus } from "@prisma/client";
import { updateTaskStatusAction, updateTaskTitleAction } from "@/app/actions/tasks";
import { toast } from "sonner";
import { format, isPast, isToday } from "date-fns";
import { Calendar, Building2, User, DollarSign, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

interface TaskKanbanBoardProps {
  initialTasks: Task[];
}

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: "TODO", title: "To Do" },
  { id: "IN_PROGRESS", title: "In Progress" },
  { id: "DONE", title: "Done" }
];

export function TaskKanbanBoard({ initialTasks }: TaskKanbanBoardProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [isPending, startTransition] = useTransition();
  const [mounted, setMounted] = useState(false);

  // Sync state with props when revalidated
  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  // Fix hydration issues with react-beautiful-dnd derivatives
  useEffect(() => {
    setMounted(true);
  }, []);

  const [optimisticTasks, addOptimisticTask] = useOptimistic(
    tasks,
    (state, { id, status, title }: { id: string; status?: TaskStatus; title?: string }) =>
      state.map((t) => (t.id === id ? { ...t, ...(status && { status }), ...(title && { title }) } : t))
  );

  const onDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const newStatus = destination.droppableId as TaskStatus;
    
    startTransition(() => {
      // Optimistically update
      addOptimisticTask({ id: draggableId, status: newStatus });
    });
    
    // Maintain state order for stability while server action processes
    const newTasks = Array.from(tasks);
    const movedTaskIndex = newTasks.findIndex(t => t.id === draggableId);
    if(movedTaskIndex > -1){
        const [movedTask] = newTasks.splice(movedTaskIndex, 1);
        movedTask.status = newStatus;
        // Simple append, actual sorting is handled by grouping logic
        newTasks.push(movedTask);
        setTasks(newTasks);
    }

    startTransition(async () => {
      const res = await updateTaskStatusAction(draggableId, newStatus);
      if (!res.success) {
        toast.error(res.error || "Failed to update task status");
        // Revert on failure
        setTasks(initialTasks);
      }
    });
  };

  if (!mounted) return null;

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex h-full flex-col sm:flex-row gap-6 p-6 overflow-x-auto">
        {COLUMNS.map((column) => {
          const colTasks = optimisticTasks.filter((t) => t.status === column.id);

          return (
            <div key={column.id} className="flex-1 min-w-[300px] flex flex-col bg-slate-900/40 rounded-xl border border-slate-800">
              <div className="p-4 border-b border-slate-800/60 flex items-center justify-between">
                <h3 className="font-semibold text-slate-200">{column.title}</h3>
                <span className="flex items-center justify-center bg-slate-800 text-slate-300 text-xs font-medium w-6 h-6 rounded-full">
                  {colTasks.length}
                </span>
              </div>

              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={cn(
                      "flex-1 p-3 space-y-3 overflow-y-auto transition-colors",
                      snapshot.isDraggingOver ? "bg-slate-800/30" : ""
                    )}
                  >
                    {colTasks.map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id} index={index}>
                        {(provided, snapshot) => (
                          <TaskCard 
                            task={task} 
                            provided={provided} 
                            snapshot={snapshot} 
                            addOptimisticTask={addOptimisticTask}
                          />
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

function TaskCard({ 
  task, 
  provided, 
  snapshot,
  addOptimisticTask
}: { 
  task: Task; 
  provided: any; 
  snapshot: any;
  addOptimisticTask: any;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(task.title);
  const [, startTitleTransition] = useTransition();

  const commitTitleEdit = () => {
    setIsEditing(false);
    const trimmed = editedTitle.trim();
    if (!trimmed || trimmed === task.title) return;
    
    startTitleTransition(async () => {
      addOptimisticTask({ id: task.id, title: trimmed });
      const res = await updateTaskTitleAction(task.id, trimmed);
      if (!res.success) {
        toast.error(res.error || "Failed to update title");
      }
    });
  };

  // Determine Badge colors
  const priorityColors = {
    LOW: "bg-slate-500/20 text-slate-400",
    MEDIUM: "bg-amber-500/20 text-amber-400",
    HIGH: "bg-rose-500/20 text-rose-400"
  };

  const isLate = task.dueDate && isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate)) && task.status !== "DONE";

  const renderEntityIcon = () => {
    switch (task.relatedEntityType) {
      case "Contact": return <User className="h-3 w-3" />;
      case "Company": return <Building2 className="h-3 w-3" />;
      case "Deal": return <DollarSign className="h-3 w-3" />;
      default: return null;
    }
  };

  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      style={provided.draggableProps.style}
      className={cn(
        "group bg-slate-800/80 border border-slate-700/50 p-4 rounded-lg shadow-sm relative",
        snapshot.isDragging ? "shadow-xl ring-2 ring-indigo-500 box-shadow scale-[1.02] cursor-grabbing" : ""
      )}
    >
      <div 
        {...provided.dragHandleProps} 
        className="absolute top-4 left-2 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab hover:text-slate-300"
      >
        <GripVertical className="h-4 w-4" />
      </div>

      <div className="pl-6 space-y-3 cursor-default">
        {isEditing ? (
          <Input
            autoFocus
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            onBlur={commitTitleEdit}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitTitleEdit();
              if (e.key === "Escape") { setEditedTitle(task.title); setIsEditing(false); }
            }}
            className="h-7 text-sm py-1 font-medium bg-slate-900 border-indigo-500/50 focus-visible:ring-1 focus-visible:ring-indigo-500"
          />
        ) : (
          <h4 
            className="text-sm font-medium text-slate-200 line-clamp-2 hover:bg-slate-700/50 rounded px-1 -mx-1 cursor-text"
            onClick={() => setIsEditing(true)}
          >
            {task.title}
          </h4>
        )}
        
        {task.description && (
          <p className="text-xs text-slate-400 line-clamp-2">{task.description}</p>
        )}

        <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-slate-700/50">
          <span className={cn("text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full", priorityColors[task.priority as keyof typeof priorityColors])}>
            {task.priority || "MEDIUM"}
          </span>

          {task.dueDate && (
            <span className={cn("text-xs flex items-center gap-1", isLate ? "text-rose-400" : "text-slate-400")}>
              <Calendar className="h-3 w-3" />
              {format(new Date(task.dueDate), "MMM d, yyyy")}
            </span>
          )}

          {task.relatedEntityType && task.relatedEntityId && (
            <span className="text-xs flex items-center gap-1 bg-slate-900/50 text-slate-400 px-2 py-0.5 rounded ml-auto">
              {renderEntityIcon()}
              {task.relatedEntityType}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
