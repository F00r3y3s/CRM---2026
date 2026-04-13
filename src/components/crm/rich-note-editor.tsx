"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { SlashCommandExtension } from "@/lib/editor/slash-commands.extension";
import { createMentionExtension } from "@/lib/editor/mention.extension";
import { Button } from "@/components/ui/button";

interface RichNoteEditorProps {
  initialContent?: string;
  onSave: (content: string) => void;
  isSaving?: boolean;
}

export function RichNoteEditor({ initialContent = "", onSave, isSaving = false }: RichNoteEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: "Type '/' for commands or start writing...",
      }),
      SlashCommandExtension,
      createMentionExtension(),
    ],
    content: initialContent,
    editorProps: {
      attributes: {
        class: "prose prose-sm prose-invert focus:outline-none min-h-[120px] p-4 text-slate-200",
      },
      handleKeyDown: (view, event) => {
        if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
          event.preventDefault();
          const html = view.state.doc.textContent.trim().length > 0 ? document.querySelector('.ProseMirror')?.innerHTML : "";
          if (html) {
             onSave(html);
          }
          return true;
        }
        return false;
      },
    },
  });

  const handleSaveBtn = () => {
    if (!editor) return;
    const html = editor.getHTML();
    if (editor.isEmpty) return;
    onSave(html);
  };

  if (!editor) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2 relative">
      <div className="border border-slate-700 bg-slate-800/50 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500 transition-all">
        <EditorContent editor={editor} />
      </div>
      
      <div className="flex items-center justify-between text-xs text-slate-500 mt-1">
        <span>Press <kbd className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">Cmd</kbd> + <kbd className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">Enter</kbd> to save</span>
        <Button 
          onClick={handleSaveBtn} 
          disabled={isSaving || editor.isEmpty} 
          size="sm" 
          className="bg-indigo-600 hover:bg-indigo-700 text-white"
        >
          {isSaving ? "Saving..." : "Save Note"}
        </Button>
      </div>
    </div>
  );
}
