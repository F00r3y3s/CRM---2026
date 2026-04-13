import { auth } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { TaskService } from "@/lib/services/task.service";
import { PageHeader } from "@/components/ui/page-header";
import { TaskKanbanBoard } from "@/components/crm/task-kanban-board";
import { CreateTaskModal } from "@/components/crm/create-task-modal";

export const metadata = {
  title: "My Tasks",
};

export default async function TasksPage() {
  const session = await auth();
  if (!session?.user?.id || !session?.user?.tenantId) redirect("/login");

  let tasks: any[] = [];
  try {
    tasks = await TaskService.getMyTasks(session.user.tenantId, session.user.id);
  } catch (error) {
    console.error("[TasksPage] Failed to fetch tasks:", error);
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <div className="p-6 pb-2">
        <PageHeader 
          title="My Tasks" 
          description="Manage your linked action items across your pipeline."
          action={<CreateTaskModal />}
        />
      </div>
      
      <div className="flex-1 overflow-hidden">
        <TaskKanbanBoard initialTasks={tasks} />
      </div>
    </div>
  );
}
