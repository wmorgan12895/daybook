import { type Editor, useEditor } from "@tiptap/react";
import { useCallback, useRef, useState } from "react";
import { editorExtensions } from "./extensions.ts";
import { styles } from "./prose.css.ts";
import { type SaveStatus, useAutosave } from "./use-autosave.ts";

const SAVE_DELAY_MS = 600;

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
  const headingRef = useRef(initialHeading);

  const save = () => onSave(headingRef.current, editor.getMarkdown());
  const { schedule, flushPending, status } = useAutosave(save, SAVE_DELAY_MS);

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
