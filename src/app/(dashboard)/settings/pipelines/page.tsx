import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PipelineService } from "@/lib/services/pipeline.service";
import { PipelineEditor } from "@/components/settings/pipeline-editor";

export default async function PipelineSettingsPage() {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const pipelines = await PipelineService.list(session.user.tenantId);

  return (
    <div className="space-y-6">
      <PipelineEditor initialData={pipelines as any} />
    </div>
  );
}
