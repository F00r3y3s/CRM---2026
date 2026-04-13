/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi } from "vitest";
import { SLASH_COMMANDS } from "@/lib/editor/slash-commands.extension";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { SlashCommandList } from "@/components/crm/slash-command-list";

describe("Slash Commands Logic", () => {
  it("renders correct HTML templates for all predefined slash commands", () => {
    SLASH_COMMANDS.forEach((cmd) => {
      const mockRun = vi.fn();
      const mockInsertContent = vi.fn().mockReturnValue({ run: mockRun });
      const mockToggleBulletList = vi.fn().mockReturnValue({ run: mockRun });
      const mockSetNode = vi.fn().mockReturnValue({ run: mockRun });
      const mockDeleteRange = vi.fn().mockReturnValue({
        insertContent: mockInsertContent,
        toggleBulletList: mockToggleBulletList,
        setNode: mockSetNode,
      });
      const mockFocus = vi.fn().mockReturnValue({ deleteRange: mockDeleteRange });
      const mockChain = vi.fn().mockReturnValue({ focus: mockFocus });

      const mockEditor = { chain: mockChain };

      // Execute command
      cmd.command({ editor: mockEditor, range: { from: 1, to: 2 } });

      // Verify chain
      expect(mockChain).toHaveBeenCalled();
      expect(mockFocus).toHaveBeenCalled();
      expect(mockDeleteRange).toHaveBeenCalledWith({ from: 1, to: 2 });

      if (cmd.title === "Heading 1") {
        expect(mockSetNode).toHaveBeenCalledWith("heading", { level: 1 });
      } else if (cmd.title === "Heading 2") {
        expect(mockSetNode).toHaveBeenCalledWith("heading", { level: 2 });
      } else if (cmd.title === "Bullet List") {
        expect(mockToggleBulletList).toHaveBeenCalled();
      } else if (cmd.title === "Meeting Note") {
        expect(mockInsertContent).toHaveBeenCalledWith(expect.stringContaining("Meeting with:"));
      } else if (cmd.title === "Call Note") {
        expect(mockInsertContent).toHaveBeenCalledWith(expect.stringContaining("Call with:"));
      }
    });
  });
});

import { act } from "@testing-library/react";

describe("SlashCommandList UI Component", () => {
  it("filters out empty item list and returns null", () => {
    const { container } = render(<SlashCommandList items={[]} command={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it("handles keyboard navigation locally when instructed by suggestion plugin", () => {
    const items = [
      { title: "One", command: vi.fn() },
      { title: "Two", command: vi.fn() },
    ];
    
    const commandSpy = vi.fn();
    const ref = React.createRef<any>();

    render(<SlashCommandList ref={ref} items={items} command={commandSpy} />);

    // Arrow down
    let handled = false;
    act(() => {
        handled = ref.current.onKeyDown({ event: { key: "ArrowDown" } });
    });
    expect(handled).toBe(true);

    // Arrow up
    act(() => {
        handled = ref.current.onKeyDown({ event: { key: "ArrowUp" } });
    });
    expect(handled).toBe(true);

    // Enter selection
    act(() => {
        handled = ref.current.onKeyDown({ event: { key: "Enter" } });
    });
    expect(handled).toBe(true);
    expect(commandSpy).toHaveBeenCalledWith(items[0]);
  });
});
