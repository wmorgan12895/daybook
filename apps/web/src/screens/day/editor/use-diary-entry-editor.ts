import { type Editor, useEditor } from "@tiptap/react";
import { useCallback, useRef, useState } from "react";
import { editorExtensions } from "./extensions.ts";
import { styles } from "./prose.css.ts";
import { useAutosave } from "./use-autosave.ts";

const SAVE_DELAY_MS = 600;

type SaveStatus = "idle" | "saving" | "saved" | "error";

interface DiaryEntryEditorState {
  readonly editor: Editor;
  readonly heading: string;
  readonly changeHeading: (heading: string) => void;
  readonly status: SaveStatus;
}

export function useDiaryEntryEditor({
  initialHeading,
  initialBody,
  onSave,
}: {
  readonly initialHeading: string;
  readonly initialBody: string;
  readonly onSave: (heading: string, body: string) => Promise<void>;
}): DiaryEntryEditorState {
  const [heading, setHeading] = useState(initialHeading);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const headingRef = useRef(initialHeading);

  const save = () => {
    setStatus("saving");
    onSave(headingRef.current, editor.getMarkdown()).then(
      () => setStatus("saved"),
      () => setStatus("error"),
    );
  };
  const { schedule, flushPending } = useAutosave(save, SAVE_DELAY_MS);

  const editor = useEditor({
    extensions: editorExtensions,
    content: initialBody,
    contentType: "markdown",
    editorProps: { attributes: { "aria-label": "Text", role: "textbox", class: styles.prose } },
    onUpdate: schedule,
    onDestroy: flushPending,
  });

  const changeHeading = useCallback(
    (next: string) => {
      headingRef.current = next;
      setHeading(next);
      schedule();
    },
    [schedule],
  );

  return { editor, heading, changeHeading, status };
}

export type { SaveStatus };
