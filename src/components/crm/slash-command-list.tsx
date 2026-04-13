"use client";

import React, { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { cn } from "@/lib/utils";

interface CommandItem {
  title: string;
  command: (props: { editor: any; range: any }) => void;
}

export interface SlashCommandListProps {
  items: CommandItem[];
  command: (item: CommandItem) => void;
}

export const SlashCommandList = forwardRef((props: SlashCommandListProps, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const selectItem = (index: number) => {
    const item = props.items[index];
    if (item) {
      props.command(item);
    }
  };

  useEffect(() => {
    setSelectedIndex(0);
  }, [props.items]);

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }: { event: KeyboardEvent }) => {
      if (event.key === "ArrowUp") {
        setSelectedIndex((prev) => (prev + props.items.length - 1) % props.items.length);
        return true;
      }

      if (event.key === "ArrowDown") {
        setSelectedIndex((prev) => (prev + 1) % props.items.length);
        return true;
      }

      if (event.key === "Enter") {
        selectItem(selectedIndex);
        return true;
      }

      return false;
    },
  }));

  if (props.items.length === 0) {
    return null;
  }

  return (
    <div className="z-50 w-64 bg-slate-900 border border-slate-700 rounded-lg shadow-xl overflow-hidden py-1">
      {props.items.map((item, index) => (
        <button
          className={cn(
            "flex w-full items-center space-x-2 px-3 py-2 text-sm text-left transition-colors",
            index === selectedIndex ? "bg-indigo-600/30 text-indigo-400" : "text-slate-300 hover:bg-slate-800"
          )}
          key={index}
          onClick={() => selectItem(index)}
        >
          {item.title}
        </button>
      ))}
    </div>
  );
});

SlashCommandList.displayName = "SlashCommandList";
