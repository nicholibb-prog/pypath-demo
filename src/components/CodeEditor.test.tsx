import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CodeEditor } from "./CodeEditor";

const press = (el: HTMLElement, init: KeyboardEventInit) =>
  el.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }));

describe("CodeEditor keys", () => {
  it("Ctrl + Enter runs the code and leaves the text alone", () => {
    const onRun = vi.fn();
    const onChange = vi.fn();
    render(<CodeEditor value="print('hi')" onChange={onChange} onRun={onRun} fontSize={14} dark={false} />);
    const editor = screen.getByRole("textbox", { name: "Python editor" });

    press(editor, { key: "Enter", keyCode: 13, ctrlKey: true });
    expect(onRun).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();

    press(editor, { key: "Enter", keyCode: 13 });
    expect(onRun).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
