"use client";

import { useTransition, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { saveScoringConfigAction } from "@/app/actions/scoring";

interface ValidationErrors {
  [key: string]: string[];
}

interface ScoringConfigFormProps {
  initialWeights: {
    profileCompleteness: number;
    companyFit: number;
    titleSeniority: number;
    engagement: number;
    recency: number;
  };
  decayRate: number;
}

export function ScoringConfigForm({ initialWeights, decayRate: initialDecayRate }: ScoringConfigFormProps) {
  const [weights, setWeights] = useState(initialWeights);
  const [decayRate, setDecayRate] = useState(initialDecayRate * 100); // 0.05 -> 5%
  const [isPending, startTransition] = useTransition();

  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);

  const handleSave = () => {
    if (totalWeight !== 100) {
      toast.error("Total weight must equal 100%");
      return;
    }

    startTransition(async () => {
      const res = await saveScoringConfigAction({
        weights,
        decayRate: decayRate / 100, // back to decimal 5% -> 0.05
      });
      
      if (res?.success) {
        toast.success("Scoring configuration saved");
      } else {
        toast.error("Failed to save", { description: res?.error });
      }
    });
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardContent className="pt-6">
          <div className="mb-6 flex justify-between items-center bg-muted/50 p-4 rounded-lg">
            <div>
              <p className="font-medium">Total Weight Allocation</p>
              <p className="text-sm text-muted-foreground">Weights must sum exactly to 100%.</p>
            </div>
            <div className={`text-2xl font-bold ${totalWeight === 100 ? "text-green-600" : "text-destructive"}`}>
              {totalWeight}%
            </div>
          </div>

          <div className="space-y-6">
            <WeightSlider
              label="Profile Completeness"
              description="Points for having email, phone, LinkedIn, title, etc."
              value={weights.profileCompleteness}
              onChange={(v) => setWeights({ ...weights, profileCompleteness: v })}
            />
            <WeightSlider
              label="Company Fit"
              description="Points for specific revenue sizes, employee counts, tech stack."
              value={weights.companyFit}
              onChange={(v) => setWeights({ ...weights, companyFit: v })}
            />
            <WeightSlider
              label="Title / Seniority"
              description="Favoring C-Suite, VP, and Director titles."
              value={weights.titleSeniority}
              onChange={(v) => setWeights({ ...weights, titleSeniority: v })}
            />
            <WeightSlider
              label="Engagement"
              description="Points per logged activity, active deal, and note."
              value={weights.engagement}
              onChange={(v) => setWeights({ ...weights, engagement: v })}
            />
            <WeightSlider
              label="Recency"
              description="Higher score for newly created or recently active leads."
              value={weights.recency}
              onChange={(v) => setWeights({ ...weights, recency: v })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div>
              <p className="font-medium">Weekly Time Decay</p>
              <p className="text-sm text-muted-foreground">
                How much should a lead's score drop every week if there is no new activity?
              </p>
            </div>
            
            <div className="flex items-center gap-6">
              <Slider
                value={[decayRate]}
                onValueChange={(vals: any) => setDecayRate(vals[0])}
                max={25}
                step={1}
                className="flex-1"
              />
              <span className="w-12 text-right font-medium">{decayRate}%</span>
            </div>
            <p className="text-xs text-muted-foreground">
              A 5% decay means a score of 100 drops to 95 after 14 days of inactivity.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button 
          onClick={handleSave} 
          disabled={isPending || totalWeight !== 100}
        >
          {isPending ? "Saving..." : "Save Configuration"}
        </Button>
      </div>
    </div>
  );
}

function WeightSlider({ label, description, value, onChange }: { 
  label: string, 
  description: string, 
  value: number, 
  onChange: (val: number) => void 
}) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between">
        <div>
          <span className="font-medium text-sm">{label}</span>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        <span className="font-medium w-12 text-right">{value}%</span>
      </div>
      <Slider
        value={[value]}
        onValueChange={(vals: any) => onChange(vals[0])}
        max={100}
        step={5}
      />
    </div>
  );
}
