import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import { UserCircle } from "lucide-react";

interface MentionItem {
  id: string;
  name: string;
  email: string;
}

interface MentionListProps {
  items: MentionItem[];
  command: (item: { id: string; label: string }) => void;
}

export const MentionList = forwardRef((props: MentionListProps, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const selectItem = (index: number) => {
    const item = props.items[index];
    if (item) {
      props.command({ id: item.id, label: item.name });
    }
  };

  const upHandler = () => {
    setSelectedIndex((selectedIndex + props.items.length - 1) % props.items.length);
  };

  const downHandler = () => {
    setSelectedIndex((selectedIndex + 1) % props.items.length);
  };

  const enterHandler = () => {
    selectItem(selectedIndex);
  };

  useEffect(() => setSelectedIndex(0), [props.items]);

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }: { event: KeyboardEvent }) => {
      if (event.key === "ArrowUp") {
        upHandler();
        return true;
      }

      if (event.key === "ArrowDown") {
        downHandler();
        return true;
      }

      if (event.key === "Enter") {
        enterHandler();
        return true;
      }

      return false;
    },
  }));

  if (!props.items.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-lg shadow-xl overflow-hidden p-2 text-sm text-slate-400">
        No users found
      </div>
    );
  }

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg shadow-xl overflow-hidden min-w-[200px] flex flex-col p-1 gap-0.5">
      {props.items.map((item, index) => (
        <button
          className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-left transition-colors ${
            index === selectedIndex
              ? "bg-slate-700 text-slate-200"
              : "text-slate-400 hover:bg-slate-700/50 hover:text-slate-300"
          }`}
          key={index}
          onClick={() => selectItem(index)}
        >
          <UserCircle className="w-4 h-4 shrink-0 text-slate-500" />
          <div className="flex flex-col">
            <span className="font-medium text-slate-200 truncate">{item.name}</span>
            {item.email && (
              <span className="text-[10px] text-slate-500 truncate mt-0.5">{item.email}</span>
            )}
          </div>
        </button>
      ))}
    </div>
  );
});

MentionList.displayName = "MentionList";
