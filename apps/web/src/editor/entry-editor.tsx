import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { Bold, Italic, List, ListOrdered } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "../components/ui/button.tsx";
import { Input } from "../components/ui/input.tsx";
import type { Entry } from "../data/client.ts";
import { cn } from "../lib/utils.ts";
import { editorExtensions } from "./extensions.ts";

const SAVE_DELAY_MS = 600;

type SaveStatus = "idle" | "saving" | "saved" | "error";

const STATUS_TEXT: Record<SaveStatus, string> = {
  idle: "",
  saving: "Saving…",
  saved: "Saved",
  error: "Couldn't save. Keep typing to retry.",
};

function EntryEditor({
  initial,
  onSave,
}: {
  readonly initial: Entry | undefined;
  readonly onSave: (heading: string, body: string) => Promise<void>;
}) {
  const [heading, setHeading] = useState(initial?.heading ?? "");
  const [status, setStatus] = useState<SaveStatus>("idle");
  const headingRef = useRef(heading);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const flushRef = useRef<() => void>(() => undefined);

  const schedule = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = undefined;
      flushRef.current();
    }, SAVE_DELAY_MS);
  }, []);

  const editor = useEditor({
    extensions: editorExtensions,
    content: initial?.body ?? "",
    contentType: "markdown",
    editorProps: { attributes: { "aria-label": "Text", role: "textbox" } },
    onUpdate: schedule,
  });

  flushRef.current = () => {
    setStatus("saving");
    onSave(headingRef.current, editor.getMarkdown()).then(
      () => setStatus("saved"),
      () => setStatus("error"),
    );
  };

  useEffect(
    () => () => {
      if (timer.current !== undefined) {
        clearTimeout(timer.current);
        flushRef.current();
      }
    },
    [],
  );

  return (
    <div className="flex flex-1 flex-col gap-3 px-4 py-3">
      <div className="flex items-center gap-2">
        <Input
          aria-label="Heading"
          className="font-medium text-lg text-muted focus:text-foreground"
          onChange={(event) => {
            headingRef.current = event.target.value;
            setHeading(event.target.value);
            schedule();
          }}
          placeholder="Heading"
          value={heading}
        />
        <span aria-live="polite" className="shrink-0 text-muted text-xs" data-testid="save-status">
          {STATUS_TEXT[status]}
        </span>
      </div>
      <Toolbar editor={editor} />
      <EditorBody editor={editor} />
    </div>
  );
}

type TiptapEditor = ReturnType<typeof useEditor>;

function EditorBody({ editor }: { readonly editor: TiptapEditor }) {
  const isEmpty = useEditorState({ editor, selector: ({ editor: current }) => current.isEmpty });
  return (
    <div className="relative flex-1">
      {isEmpty ? (
        <span aria-hidden={true} className="pointer-events-none absolute text-lg text-muted">
          Text
        </span>
      ) : null}
      <EditorContent editor={editor} />
    </div>
  );
}

function Toolbar({ editor }: { readonly editor: TiptapEditor }) {
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
    }),
  });
  const tools = [
    {
      key: "bold",
      label: "Bold",
      icon: Bold,
      run: () => editor.chain().focus().toggleBold().run(),
    },
    {
      key: "italic",
      label: "Italic",
      icon: Italic,
      run: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      key: "bulletList",
      label: "Bulleted list",
      icon: List,
      run: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      key: "orderedList",
      label: "Numbered list",
      icon: ListOrdered,
      run: () => editor.chain().focus().toggleOrderedList().run(),
    },
  ] as const;
  return (
    <div aria-label="Formatting" className="flex gap-1" role="toolbar">
      {tools.map(({ key, label, icon: Icon, run }) => (
        <Button
          aria-label={label}
          aria-pressed={active[key]}
          className={cn(active[key] && "bg-surface-raised text-accent")}
          key={key}
          onClick={run}
          size="icon"
          variant="ghost"
        >
          <Icon />
        </Button>
      ))}
    </div>
  );
}

export { EntryEditor };
