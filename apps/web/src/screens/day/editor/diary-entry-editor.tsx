import type { ChangeEvent } from "react";
import { Input } from "../../../design-system/controls/input.tsx";
import { Text } from "../../../design-system/display/text.tsx";
import { styles } from "./diary-entry-editor.css.ts";
import { EditorBody } from "./editor-body.tsx";
import { EditorToolbar } from "./editor-toolbar.tsx";
import type { SaveStatus } from "./use-autosave.ts";
import { useDiaryEntryEditor } from "./use-diary-entry-editor.ts";

const STATUS_TEXT: Record<SaveStatus, string> = {
  idle: "",
  saving: "Saving…",
  saved: "Saved",
  error: "Couldn't save. Keep typing to retry.",
};

export function DiaryEntryEditor({
  initialHeading,
  initialBody,
  onSave,
}: {
  readonly initialHeading: string;
  readonly initialBody: string;
  readonly onSave: (heading: string, body: string) => Promise<void>;
}) {
  const { editor, heading, changeHeading, status } = useDiaryEntryEditor({
    initialHeading,
    initialBody,
    onSave,
  });
  const handleHeadingChange = (event: ChangeEvent<HTMLInputElement>) =>
    changeHeading(event.target.value);

  return (
    <div className={styles.editor}>
      <div className={styles.headingRow}>
        <Input
          aria-label="Heading"
          onChange={handleHeadingChange}
          placeholder="Heading"
          value={heading}
          variant="heading"
        />
        <Text
          aria-live="polite"
          as="span"
          className={styles.status}
          data-testid="save-status"
          size="xs"
          tone="muted"
        >
          {STATUS_TEXT[status]}
        </Text>
      </div>
      <EditorToolbar editor={editor} />
      <EditorBody editor={editor} />
    </div>
  );
}
