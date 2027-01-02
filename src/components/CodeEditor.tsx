import { useEffect, useRef } from "react";
import { EditorView, keymap, lineNumbers, highlightActiveLine } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";

interface Props {
  value: string;
  onChange: (v: string) => void;
  onRun?: () => void;
  fontSize: number;
  dark: boolean;
  label?: string;
}

export function CodeEditor({ value, onChange, onRun, fontSize, dark, label = "Python editor" }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  onChangeRef.current = onChange;
  onRunRef.current = onRun;

  useEffect(() => {
    if (!host.current) return;
    const runKey = keymap.of([
      {
        key: "Mod-Enter",
        run: () => {
          onRunRef.current?.();
          return true;
        },
      },
    ]);
    const leaveKey = keymap.of([
      {
        key: "Escape",
        run: (v) => {
          v.contentDOM.blur();
          return true;
        },
      },
    ]);
    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        history(),
        python(),
        // Before the default keys, where Mod-Enter adds an empty line.
        runKey,
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        leaveKey,
        EditorView.updateListener.of((u) => {
          if (u.docChanged) onChangeRef.current(u.state.doc.toString());
        }),
        EditorView.theme({
          "&": { height: "100%", fontSize: `${fontSize}px` },
          ".cm-scroller": { overflow: "auto" },
        }),
        EditorView.contentAttributes.of({
          "aria-label": label,
        }),
        ...(dark ? [oneDark] : []),
      ],
    });
    view.current = new EditorView({ state, parent: host.current });
    return () => {
      view.current?.destroy();
      view.current = null;
    };
    // recreate when theme, font, or accessible name change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dark, fontSize, label]);

  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const cur = v.state.doc.toString();
    if (cur !== value) {
      v.dispatch({ changes: { from: 0, to: cur.length, insert: value } });
    }
  }, [value]);

  return (
    <div
      ref={host}
      className="h-full min-h-[12rem] overflow-hidden rounded-xl border"
      style={{ borderColor: "var(--line)" }}
    />
  );
}
