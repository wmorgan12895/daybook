import { type Editor, useEditorState } from "@tiptap/react";
import { Bold, Italic, List, ListOrdered } from "lucide-react";
import type { MouseEvent } from "react";
import { Button } from "../../../design-system/controls/button.tsx";
import { Toolbar } from "../../../design-system/layout/toolbar.tsx";

const TOOLS = [
  {
    key: "bold",
    label: "Bold",
    icon: Bold,
    run: (editor: Editor) => editor.chain().focus().toggleBold().run(),
  },
  {
    key: "italic",
    label: "Italic",
    icon: Italic,
    run: (editor: Editor) => editor.chain().focus().toggleItalic().run(),
  },
  {
    key: "bulletList",
    label: "Bulleted list",
    icon: List,
    run: (editor: Editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    key: "orderedList",
    label: "Numbered list",
    icon: ListOrdered,
    run: (editor: Editor) => editor.chain().focus().toggleOrderedList().run(),
  },
] as const;

/** Tiptap refocuses the text a frame late, so a tool never takes focus from it. */
function keepFocusInText(event: MouseEvent) {
  event.preventDefault();
}

export function EditorToolbar({ editor }: { readonly editor: Editor }) {
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
    }),
  });
  const tools = TOOLS.map((tool) => ({ ...tool, toggle: () => tool.run(editor) }));

  return (
    <Toolbar label="Formatting">
      {tools.map(({ key, label, icon: Icon, toggle }) => (
        <Button
          aria-label={label}
          aria-pressed={active[key]}
          key={key}
          onClick={toggle}
          onMouseDown={keepFocusInText}
          size="icon"
          variant="ghost"
        >
          <Icon />
        </Button>
      ))}
    </Toolbar>
  );
}
