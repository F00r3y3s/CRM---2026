"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import { Settings } from "lucide-react";

interface Pipeline {
  id: string;
  name: string;
  isDefault: boolean;
}

interface PipelineSelectorProps {
  pipelines: Pipeline[];
  currentPipelineId: string;
}

export function PipelineSelector({ pipelines, currentPipelineId }: PipelineSelectorProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleChange = (pipelineId: string | null) => {
    if (pipelineId) router.push(`${pathname}?pipeline=${pipelineId}`);
  };

  return (
    <div className="flex items-center gap-3">
      <Select value={currentPipelineId} onValueChange={handleChange}>
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Select pipeline" />
        </SelectTrigger>
        <SelectContent>
          {pipelines.map((p) => (
            <SelectItem key={p.id} value={p.id}>
              {p.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Link
        href="/settings/pipelines"
        className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
      >
        <Settings className="h-3 w-3" /> Manage
      </Link>
    </div>
  );
}
