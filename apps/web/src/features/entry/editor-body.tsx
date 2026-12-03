import { type Editor, EditorContent, useEditorState } from "@tiptap/react";
import { Text } from "../../design-system/text.tsx";
import { styles } from "./entry-editor.css.ts";

export function EditorBody({ editor }: { readonly editor: Editor }) {
  const isEmpty = useEditorState({ editor, selector: ({ editor: current }) => current.isEmpty });
  return (
    <div className={styles.body}>
      {isEmpty ? (
        <Text aria-hidden={true} as="span" className={styles.placeholder} size="lg" tone="muted">
          Text
        </Text>
      ) : null}
      <EditorContent editor={editor} />
    </div>
  );
}
