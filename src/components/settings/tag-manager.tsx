"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, Plus, Trash2, Edit2 } from "lucide-react";

export function TagManager({ 
  onAddTag 
}: { 
  onAddTag?: (name: string, color: string) => Promise<void> 
}) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#6b7280");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (onAddTag) {
        await onAddTag(name, color);
      } else {
        // Fallback simulation
        await new Promise((r) => setTimeout(r, 600));
      }
      setOpen(false);
      setName("");
      setColor("#6b7280");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" /> Add Tag
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Tag</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Tag Name</Label>
            <Input 
              id="name" 
              placeholder="e.g., VIP, Churned, Partner" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required 
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="color">Tag Color</Label>
            <div className="flex gap-4 items-center">
              <div className="h-10 w-24 rounded-md border overflow-hidden shrink-0">
                <input 
                  type="color" 
                  id="color"
                  className="w-full h-full p-0 border-0 m-0 cursor-pointer" 
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                />
              </div>
              <div 
                className="flex items-center gap-2 border rounded-full px-3 py-1"
                style={{ backgroundColor: `${color}20` }}
              >
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-sm font-medium" style={{ color: color }}>{name || "Preview"}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || !name}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Tag
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
