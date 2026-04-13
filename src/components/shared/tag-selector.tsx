"use client";

import { useState, useTransition } from "react";
import { Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { createTag, addTagToEntity, removeTagFromEntity } from "@/app/actions/tags";
import { Loader2 } from "lucide-react";

interface Tag {
  id: string;
  name: string;
  color: string | null;
}

interface TagSelectorProps {
  entityType: "Contact" | "Company" | "Deal";
  entityId: string;
  currentTags: { tag: Tag }[];
  allTags: Tag[];
}

export function TagSelector({ entityType, entityId, currentTags, allTags }: TagSelectorProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");

  const handleAddTag = (tagId: string) => {
    startTransition(async () => {
      await addTagToEntity(tagId, entityType, entityId);
      setOpen(false);
    });
  };

  const handleRemoveTag = (tagId: string) => {
    startTransition(async () => {
      await removeTagFromEntity(tagId, entityType, entityId);
    });
  };

  const handleCreateTag = () => {
    if (!search) return;
    startTransition(async () => {
      const newTag = await createTag({ name: search, color: "#e2e8f0" });
      await addTagToEntity(newTag.id, entityType, entityId);
      setOpen(false);
      setSearch("");
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {currentTags.map(({ tag }) => (
        <Badge
          key={tag.id}
          variant="secondary"
          className="flex items-center gap-1"
          style={{ backgroundColor: tag.color || undefined }}
        >
          {tag.name}
          <button
            onClick={(e) => {
              e.preventDefault();
              handleRemoveTag(tag.id);
            }}
            className="ml-1 rounded-full hover:bg-black/10 p-0.5"
            disabled={isPending}
            type="button"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button variant="outline" size="sm" className="h-6 border-dashed text-xs">
              <Plus className="mr-1 h-3 w-3" /> Add Tag
            </Button>
          }
        />
        <PopoverContent className="w-[200px] p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput 
              placeholder="Search or create..." 
              value={search}
              onValueChange={setSearch}
            />
            <CommandList>
              <CommandGroup>
                {allTags
                  .filter(tag => tag.name.toLowerCase().includes(search.toLowerCase()))
                  .filter(tag => !currentTags.find(ct => ct.tag.id === tag.id))
                  .map((tag) => (
                    <CommandItem
                      key={tag.id}
                      onSelect={() => handleAddTag(tag.id)}
                    >
                      <div
                        className="mr-2 h-3 w-3 rounded-full"
                        style={{ backgroundColor: tag.color || "#e2e8f0" }}
                      />
                      {tag.name}
                    </CommandItem>
                  ))}
              </CommandGroup>
              
              {search && !allTags.find(t => t.name.toLowerCase() === search.toLowerCase()) && (
                <div className="p-2 border-t">
                  <Button 
                    size="sm" 
                    variant="ghost"
                    className="w-full justify-start text-xs"
                    onClick={handleCreateTag}
                    disabled={isPending}
                  >
                    <Plus className="mr-2 h-3 w-3" /> Create "{search}"
                  </Button>
                </div>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {isPending && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
    </div>
  );
}
