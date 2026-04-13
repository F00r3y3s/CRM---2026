"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createTaskAction, searchEntitiesAction } from "@/app/actions/tasks";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { useDebounce } from "use-debounce";
import { useEffect } from "react";

export function CreateTaskModal() {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [relatedEntityType, setRelatedEntityType] = useState("None");
  const [relatedEntityId, setRelatedEntityId] = useState("");
  
  // Combobox search state
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery] = useDebounce(searchQuery, 300);
  const [searchResults, setSearchResults] = useState<{ id: string; name: string; type: string }[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setSearchResults([]);
      return;
    }
    
    setIsSearching(true);
    searchEntitiesAction(debouncedQuery).then((res) => {
      if (res.success && res.data) {
        setSearchResults(res.data);
      }
      setIsSearching(false);
    });
  }, [debouncedQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        title,
        description,
        priority,
        dueDate: dueDate || null,
        relatedEntityType: relatedEntityType === "None" ? null : relatedEntityType,
        relatedEntityId: relatedEntityId || null,
      };

      const res = await createTaskAction(payload as any);
      if (res.success) {
        toast.success("Task created successfully");
        setOpen(false);
        // Reset form
        setTitle("");
        setDescription("");
        setPriority("MEDIUM");
        setDueDate("");
        setRelatedEntityType("None");
        setRelatedEntityId("");
        
        router.refresh(); // Ensure context is refreshed if not already handled
      } else {
        toast.error(res.error || "Failed to create task");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
            <Plus className="h-4 w-4" />
            New Task
          </Button>
        }
      />
      
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title <span className="text-rose-500">*</span></Label>
              <Input 
                id="title" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                required 
                placeholder="Follow up with prospect..." 
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea 
                id="description" 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                className="resize-none" 
                rows={3} 
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Priority</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="dueDate">Due Date</Label>
                <Input 
                  id="dueDate" 
                  type="date" 
                  value={dueDate} 
                  onChange={(e) => setDueDate(e.target.value)} 
                />
              </div>
            </div>

            <div className="grid gap-2 border-t border-slate-800 pt-4 mt-2">
              <Label>Related Entity (Optional)</Label>
              <div className="grid grid-cols-[120px_1fr] gap-2">
                <Select value={relatedEntityType} onValueChange={(val) => {
                  setRelatedEntityType(val);
                  setRelatedEntityId(""); // Reset ID on type change
                }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="None">None</SelectItem>
                    <SelectItem value="Contact">Contact</SelectItem>
                    <SelectItem value="Company">Company</SelectItem>
                    <SelectItem value="Deal">Deal</SelectItem>
                  </SelectContent>
                </Select>

                <div className="relative">
                  <Input 
                    placeholder="Search..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    disabled={relatedEntityType === "None"}
                  />
                  
                  {/* Custom simplified Combobox dropdown */}
                  {searchQuery.length >= 2 && relatedEntityType !== "None" && !relatedEntityId && (
                    <div className="absolute top-11 left-0 right-0 bg-slate-900 border border-slate-800 rounded-md shadow-lg z-50 max-h-48 overflow-y-auto w-full">
                      {isSearching ? (
                        <div className="p-2 text-sm text-slate-400 text-center">Searching...</div>
                      ) : searchResults.length > 0 ? (
                        <div className="flex flex-col">
                          {searchResults
                            .filter(r => relatedEntityType === "None" || r.type === relatedEntityType)
                            .map(result => (
                            <button
                              type="button"
                              key={`${result.type}-${result.id}`}
                              className="text-left px-3 py-2 text-sm hover:bg-slate-800 focus:bg-slate-800 focus:outline-none flex justify-between"
                              onClick={() => {
                                setRelatedEntityId(result.id);
                                setRelatedEntityType(result.type as any);
                                setSearchQuery(result.name); // Fill input with name
                              }}
                            >
                              <span className="truncate pr-2 text-slate-200">{result.name}</span>
                              <span className="text-xs text-slate-500 shrink-0">{result.type}</span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="p-2 text-sm text-slate-500 text-center">No results found</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !title} className="bg-indigo-600 hover:bg-indigo-700 text-white">
              {isPending ? "Creating..." : "Create Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
