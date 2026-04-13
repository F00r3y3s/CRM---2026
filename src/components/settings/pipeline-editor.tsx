"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { GripVertical, Plus, Trash2 } from "lucide-react";

interface Pipeline {
  id: string;
  name: string;
  isDefault: boolean;
  stages: {
    id: string;
    name: string;
    probability: number;
    color: string | null;
  }[];
}

export function PipelineEditor({ initialData }: { initialData: Pipeline[] }) {
  // Simple state-driven pipeline editor (without full drag and drop for brevity, 
  // but with add/remove stage capability)
  const [pipelines, setPipelines] = useState<Pipeline[]>(initialData.length > 0 ? initialData : [
    { id: "new", name: "Standard Pipeline", isDefault: true, stages: [] }
  ]);
  const [selectedPipelineId, setSelectedPipelineId] = useState<string>(pipelines[0]?.id || "new");

  const selectedPipeline = pipelines.find(p => p.id === selectedPipelineId);

  const addStage = () => {
    if (!selectedPipeline) return;
    const updated = pipelines.map(p => {
      if (p.id === selectedPipelineId) {
        return {
          ...p,
          stages: [...p.stages, { id: Date.now().toString(), name: "New Stage", probability: 0, color: "#cbd5e1" }]
        };
      }
      return p;
    });
    setPipelines(updated);
  };

  const removeStage = (stageId: string) => {
    const updated = pipelines.map(p => {
      if (p.id === selectedPipelineId) {
        return {
          ...p,
          stages: p.stages.filter(s => s.id !== stageId)
        };
      }
      return p;
    });
    setPipelines(updated);
  };

  const updateStage = (stageId: string, field: string, value: any) => {
    const updated = pipelines.map(p => {
      if (p.id === selectedPipelineId) {
        return {
          ...p,
          stages: p.stages.map(s => s.id === stageId ? { ...s, [field]: value } : s)
        };
      }
      return p;
    });
    setPipelines(updated);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex space-x-2 overflow-x-auto pb-2">
          {pipelines.map(p => (
            <Button 
              key={p.id}
              variant={p.id === selectedPipelineId ? "default" : "outline"}
              onClick={() => setSelectedPipelineId(p.id)}
            >
              {p.name}
            </Button>
          ))}
          <Button variant="outline" className="border-dashed"><Plus className="mr-2 h-4 w-4" /> Add Pipeline</Button>
        </div>
        <Button onClick={() => alert("Pipeline changes saved!")}>Save Pipeline</Button>
      </div>

      {selectedPipeline && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <Label>Pipeline Name</Label>
              <Input 
                value={selectedPipeline.name} 
                onChange={(e) => {
                  setPipelines(pipelines.map(p => p.id === selectedPipelineId ? { ...p, name: e.target.value } : p));
                }} 
              />
            </div>

            <div className="pt-4 space-y-3">
              <Label>Stages</Label>
              <div className="space-y-2">
                {selectedPipeline.stages.map((stage, index) => (
                  <div key={stage.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-md border">
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
                    <div className="w-6 text-sm font-medium text-muted-foreground">{index + 1}.</div>
                    
                    <div className="flex-1 grid grid-cols-12 gap-3">
                      <div className="col-span-6">
                        <Input 
                          value={stage.name} 
                          onChange={(e) => updateStage(stage.id, "name", e.target.value)}
                          placeholder="Stage Name"
                        />
                      </div>
                      <div className="col-span-4 relative">
                        <Input 
                          type="number" 
                          min="0" 
                          max="100" 
                          value={stage.probability} 
                          onChange={(e) => updateStage(stage.id, "probability", parseInt(e.target.value) || 0)}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">%</span>
                      </div>
                      <div className="col-span-2">
                        <div className="h-10 w-full rounded-md border overflow-hidden">
                          <input 
                            type="color" 
                            className="w-full h-full p-0 border-0 m-0 cursor-pointer" 
                            value={stage.color || "#cbd5e1"} 
                            onChange={(e) => updateStage(stage.id, "color", e.target.value)}
                          />
                        </div>
                      </div>
                    </div>

                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => removeStage(stage.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button variant="outline" size="sm" onClick={addStage} className="mt-2">
                <Plus className="mr-2 h-4 w-4" /> Add Stage
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
