"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { dealSchema, DealInput } from "@/lib/validations/deal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface PipelineStage {
  id: string;
  name: string;
  probability: number;
}

interface Pipeline {
  id: string;
  name: string;
  isDefault: boolean;
  stages: PipelineStage[];
}

interface DealFormProps {
  initialData?: Partial<DealInput> & { id?: string };
  pipelines: Pipeline[];
  contacts: { id: string; firstName: string; lastName: string }[];
  companies: { id: string; name: string }[];
  users: { id: string; name: string | null }[];
  onSubmit: (data: DealInput) => Promise<any>;
  mode: "create" | "edit";
}

export function DealForm({ initialData, pipelines, contacts, companies, users, onSubmit, mode }: DealFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const defaultPipeline = pipelines.find((p) => p.isDefault) || pipelines[0];

  const form = useForm<DealInput>({
    resolver: zodResolver(dealSchema) as any,
    defaultValues: {
      title: initialData?.title || "",
      value: initialData?.value || 0,
      currency: initialData?.currency || "USD",
      pipelineId: initialData?.pipelineId || defaultPipeline?.id || "",
      stageId: initialData?.stageId || defaultPipeline?.stages[0]?.id || "",
      companyId: initialData?.companyId || undefined,
      contactId: initialData?.contactId || undefined,
      ownerId: initialData?.ownerId || undefined,
      status: initialData?.status || "OPEN",
    },
  });

  const selectedPipelineId = form.watch("pipelineId");
  const selectedPipeline = pipelines.find((p) => p.id === selectedPipelineId);
  const stages = selectedPipeline?.stages || [];

  // Reset stage when pipeline changes
  useEffect(() => {
    if (stages.length > 0 && !stages.find((s) => s.id === form.getValues("stageId"))) {
      form.setValue("stageId", stages[0].id);
    }
  }, [selectedPipelineId, stages, form]);

  const handleSubmit = async (data: DealInput) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
      router.push("/deals");
    } catch (error) {
      console.error("Failed to save deal:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit as any)}>
      <Card>
        <CardContent className="pt-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Deal Title *</Label>
            <Input
              id="title"
              {...form.register("title")}
              placeholder="Enterprise license deal"
            />
            {form.formState.errors.title && (
              <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="value">Value</Label>
              <Input
                id="value"
                type="number"
                step="0.01"
                {...form.register("value", { valueAsNumber: true })}
                placeholder="10000"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Input
                id="currency"
                {...form.register("currency")}
                placeholder="USD"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expectedClose">Expected Close</Label>
              <Input
                id="expectedClose"
                type="date"
                onChange={(e) => {
                  const date = e.target.value ? new Date(e.target.value) : undefined;
                  form.setValue("expectedClose", date as any);
                }}
                defaultValue={initialData?.expectedClose ? new Date(initialData.expectedClose).toISOString().split("T")[0] : ""}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Pipeline *</Label>
              <Select
                value={form.watch("pipelineId")}
                onValueChange={(v) => { if (v) form.setValue("pipelineId", v); }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select pipeline" />
                </SelectTrigger>
                <SelectContent>
                  {pipelines.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Stage *</Label>
              <Select
                value={form.watch("stageId")}
                onValueChange={(v) => { if (v) form.setValue("stageId", v); }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select stage" />
                </SelectTrigger>
                <SelectContent>
                  {stages.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} ({s.probability}%)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Contact</Label>
              <Select
                value={form.watch("contactId") || "none"}
                onValueChange={(v) => form.setValue("contactId", v === "none" ? undefined : v as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Link a contact" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No contact</SelectItem>
                  {contacts.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Company</Label>
              <Select
                value={form.watch("companyId") || "none"}
                onValueChange={(v) => form.setValue("companyId", v === "none" ? undefined : v as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Link a company" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No company</SelectItem>
                  {companies.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Owner</Label>
            <Select
              value={form.watch("ownerId") || "none"}
              onValueChange={(v) => form.setValue("ownerId", v === "none" ? undefined : v as any)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Assign owner" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Unassigned</SelectItem>
                {users.map((u) => (
                  <SelectItem key={u.id} value={u.id}>{u.name || u.id}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === "create" ? "Create Deal" : "Save Changes"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
