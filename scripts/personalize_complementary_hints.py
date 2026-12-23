#!/usr/bin/env python3
"""Give complementary-day exercises their own hint ladders.

PyPath-06 owns days 1, 2, 4, 5, 8, 11, 15, and 21. This pass covers the
other days, where one shared ladder was pasted onto every exercise and
"Show me" / partial hints could reveal a different program.

Days, exercise ids, and exercise kinds stay the same.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DAYS = ROOT / "src" / "content" / "days"
# Primary pedagogy agent (PyPath-06) owns these day files.
SKIP = {1, 2, 4, 5, 8, 11, 15, 21}

CONCEPT_NUDGE = {
    "var.box": "A name holds the value you last stored in it. print(n) shows the value, not the letters n.",
    "var.name": "A name holds the value you last stored in it. print(n) shows the value, not the letters n.",
    "assign.eq": "One = stores a value. Two == asks whether two values match.",
    "assign.direction": "The name on the left receives the value on the right.",
    "input.str": "input() always hands you text. int() is what turns that text into a number.",
    "int.div": "/ always makes a float. // counts how many whole groups fit.",
    "modulo.sign": "% is the leftover after whole groups, not percent.",
    "num.ops": "Pick the operator that matches the question: / for a decimal, // for whole groups, % for the leftover.",
    "while.exit": "The body runs only while the test is still true. Watch the line that updates the test.",
    "range.inclusive": "range(start, stop) starts at start and stops before stop.",
    "loop.while": "The body runs only while the test is still true. Watch the line that updates the test.",
    "loop.for": "A for loop visits each value once. Indented lines repeat; lines under the loop run after it.",
    "loop.body.print": "Every indented line under the loop repeats. A print lined up with for runs once.",
    "index.one": "The first slot is 0. The last valid slot is len - 1, or -1. len itself is off the end.",
    "offby.len": "The last valid index is len - 1. range(len(xs)) stays in bounds; range(len(xs) + 1) does not.",
    "list.index": "Count slots from 0. The first item is [0] and the last item is [-1].",
    "list.slice": "A slice [start:stop] includes start and stops before stop.",
    "slice.end.exclusive": "The stop index is not included, the same exclusive-stop rule as range.",
    "list.alias": "b = a is a second name for the same list. Use .copy() when the copy must stay independent.",
    "list.mutate.iter": "Appending inside a for loop adds items at the tail. A flag can keep that to one extra item.",
    "dict.lookup": "A dict answers by key. The key you write must be one that was stored.",
    "dict.key.missing": "A missing key raises KeyError. Check membership, or catch KeyError, before you read it.",
    "dict.order.index": "A dict is not a list. You look up a key; you do not count a position.",
    "func.print.return": "print shows a value and gives back None. return hands the value to the caller.",
    "func.scope.global": "A name assigned inside a function stays inside that function unless you pass it back.",
    "func.arg.order": "Arguments line up by position with the parameters, left to right.",
    "str.concat.num": "You cannot glue a number onto a string with +. Convert with str() or use an f-string.",
    "except.bare": "Name the error you expect, such as FileNotFoundError. A bare except hides other bugs.",
    "file.close": "with open(...) closes the file for you, even when something inside fails.",
    "json.str.vs.obj": "A JSON file starts as text. json.loads turns that text into a dict or list.",
    "list.comp": "A comprehension builds a new list: [expr for item in items if test].",
    "sort.inplace": "list.sort() changes the list and returns None. sorted(xs) returns a new list.",
    "bool.truthy": "0, empty text, and empty containers are false. Other numbers and non-empty text are true.",
    "truthy.zero": "0 is false in a test. A countdown that should stop at 0 needs a comparison, not just the number.",
    "none.eq": "None is a value. Use is None, and remember print returns None.",
    "print.sep.concat": "print(a, b) puts a space between the values. It does not glue them into one word.",
    "fstring.quote": "An f-string evaluates {name} inside the quotes. Without the f, the braces stay as text.",
    "quote.mix": "A string starts and ends with the same quote mark.",
    "indent.decor": "The body under if, for, while, or def must be indented together.",
    "and.or.chain": "and stops when it sees a false value. or stops when it sees a true value.",
    "if.else": "if chooses one indented path. == compares; = stores.",
    "project.story": "Read input into a name, then print or branch using that name.",
    "checkpoint.d7": "Convert input with int() before math, compare with ==, and indent only the branch body.",
    "checkpoint.d14": "Loop the list, look up dict keys, and copy a list when you mean a separate list.",
    "checkpoint.d30": "Small functions, a list of dicts, and one local JSON file. Stay inside this task.",
    "capstone.plan": "Say what the data is (a list of dicts) and what each function returns.",
    "capstone.test": "Name the bug you fixed and the check that proves it.",
    "capstone.polish": "Reuse the same add-and-total shape. Return numbers; print only what the test asks for.",
    "capstone.build": "Build the function the prompt names, then print only the required lines.",
}

CONCEPT_CLUE = {
    "var.box": "Read the value stored in the name, not the name's spelling.",
    "var.name": "Read the value stored in the name, not the name's spelling.",
    "int.div": "Use // when you want whole groups, and / when a decimal is right.",
    "modulo.sign": "Divide into whole groups, then % is what is left over.",
    "index.one": "If the first item is what you want, the index is 0, not 1 and not len.",
    "offby.len": "Stop one before len. The last item is xs[-1] or xs[len(xs) - 1].",
    "list.index": "Point at one slot: [0] is first, [-1] is last.",
    "list.slice": "Write [start:stop] and stop before stop.",
    "slice.end.exclusive": "Include the start index and drop the stop index.",
    "list.alias": "Assignment shares the list. .copy() makes an independent list.",
    "range.inclusive": "Count the values that are >= start and < stop.",
    "while.exit": "Include a line only if the condition is still true when that print runs.",
    "loop.while": "Include a line only if the condition is still true when that print runs.",
    "func.print.return": "If the function prints, the caller receives None. If it returns, the caller receives the value.",
    "input.str": "Keep the text as text until you actually need a number, then wrap it in int().",
    "json.str.vs.obj": "Until you call json.loads, you still have a string.",
    "except.bare": "Catch the specific error the prompt names.",
    "file.close": "Open the file with with so it closes when the block ends.",
    "str.concat.num": "Convert the number, or use an f-string, before you join it to text.",
    "dict.lookup": "Use the key that was stored, spelling and type included.",
    "dict.key.missing": "That key was never stored, so a bare lookup crashes.",
    "list.mutate.iter": "The flag lets the append happen once; then the loop finishes the original items.",
    "print.sep.concat": "print with a comma separates by a space. It does not smash the words together.",
    "bool.truthy": "Ask whether this value is empty or zero before you call it true.",
    "sort.inplace": "If you need the list back, use sorted. sort() itself returns None.",
    "list.comp": "Keep the if test next to the item you want to keep.",
}


def skip_string(src: str, i: int) -> int:
    quote = src[i]
    i += 1
    if quote == "`":
        while i < len(src):
            if src[i] == "\\":
                i += 2
                continue
            if src[i] == "`":
                return i + 1
            if src[i] == "$" and i + 1 < len(src) and src[i + 1] == "{":
                depth = 1
                i += 2
                while i < len(src) and depth:
                    if src[i] in "\"'`":
                        i = skip_string(src, i)
                        continue
                    if src[i] == "{":
                        depth += 1
                    elif src[i] == "}":
                        depth -= 1
                    i += 1
                continue
            i += 1
        raise ValueError("unterminated template")
    while i < len(src):
        if src[i] == "\\":
            i += 2
            continue
        if src[i] == quote:
            return i + 1
        i += 1
    raise ValueError("unterminated string")


def decode_string(raw: str) -> str:
    """Decode a JS string or template literal, including the quotes."""
    if raw[0] == "`":
        body = raw[1:-1]
        out = []
        i = 0
        while i < len(body):
            if body[i] == "\\" and i + 1 < len(body):
                n = body[i + 1]
                out.append({"n": "\n", "t": "\t", "r": "\r", "\\": "\\", "`": "`", "$": "$"}.get(n, n))
                i += 2
                continue
            out.append(body[i])
            i += 1
        return "".join(out)
    return json.loads(raw)


def find_hint_objects(src: str) -> list[tuple[int, int, int, int]]:
    """Return (obj_start, obj_end, hint_start, hint_end) for each hintLadder: L."""
    stack: list[int] = []
    pending: dict[int, tuple[int, int]] = {}
    found: list[tuple[int, int, int, int]] = []
    i = 0
    n = len(src)
    while i < n:
        c = src[i]
        if c == "/" and i + 1 < n and src[i + 1] == "/":
            i = src.find("\n", i)
            if i < 0:
                break
            continue
        if c == "/" and i + 1 < n and src[i + 1] == "*":
            end = src.find("*/", i + 2)
            i = n if end < 0 else end + 2
            continue
        if c in "\"'`":
            i = skip_string(src, i)
            continue
        if c == "{":
            stack.append(i)
            i += 1
            continue
        if c == "}":
            if not stack:
                raise ValueError("unbalanced }")
            start = stack.pop()
            i += 1
            if start in pending:
                hint_span = pending.pop(start)
                found.append((start, i, hint_span[0], hint_span[1]))
            continue
        if src.startswith("hintLadder", i) and stack:
            m = re.match(r"hintLadder:\s*L\b", src[i:])
            if m:
                pending[stack[-1]] = (i, i + m.end())
                i += m.end()
                continue
        i += 1
    if stack or pending:
        raise ValueError(f"unbalanced scan stack={len(stack)} pending={len(pending)}")
    return found


def top_level_span(obj: str, name: str) -> tuple[int, int] | None:
    """Span of a top-level property value inside an object literal (including braces)."""
    i = 1
    depth_brace = 0
    depth_brack = 0
    n = len(obj)
    while i < n - 1:
        c = obj[i]
        if c in "\"'`":
            i = skip_string(obj, i)
            continue
        if c == "{":
            depth_brace += 1
            i += 1
            continue
        if c == "}":
            depth_brace -= 1
            i += 1
            continue
        if c == "[":
            depth_brack += 1
            i += 1
            continue
        if c == "]":
            depth_brack -= 1
            i += 1
            continue
        if depth_brace == 0 and depth_brack == 0 and re.match(rf"{name}\b", obj[i:]):
            j = i + len(name)
            while j < n and obj[j] in " \t":
                j += 1
            if j < n and obj[j] == ":":
                j += 1
                while j < n and obj[j] in " \t\n":
                    j += 1
                return (j, value_end(obj, j))
        i += 1
    return None


def value_end(src: str, i: int) -> int:
    if src[i] in "\"'`":
        return skip_string(src, i)
    if src[i] == "{":
        depth = 0
        while i < len(src):
            if src[i] in "\"'`":
                i = skip_string(src, i)
                continue
            if src[i] == "{":
                depth += 1
            elif src[i] == "}":
                depth -= 1
                if depth == 0:
                    return i + 1
            i += 1
    if src[i] == "[":
        depth = 0
        while i < len(src):
            if src[i] in "\"'`":
                i = skip_string(src, i)
                continue
            if src[i] == "[":
                depth += 1
            elif src[i] == "]":
                depth -= 1
                if depth == 0:
                    return i + 1
            i += 1
    while i < len(src) and src[i] not in ",\n}":
        i += 1
    return i


def read_string_prop(obj: str, name: str) -> str | None:
    span = top_level_span(obj, name)
    if not span:
        return None
    raw = obj[span[0] : span[1]].strip()
    if not raw or raw[0] not in "\"'`":
        return None
    return decode_string(raw)


def read_string_array(obj: str, name: str) -> list[str] | None:
    span = top_level_span(obj, name)
    if not span:
        return None
    raw = obj[span[0] : span[1]].strip()
    if not raw.startswith("["):
        return None
    return [decode_string(m.group(0)) for m in re.finditer(r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'', raw)]


def iter_objects(src: str):
    stack: list[int] = []
    i = 0
    while i < len(src):
        c = src[i]
        if c in "\"'`":
            i = skip_string(src, i)
            continue
        if c == "{":
            stack.append(i)
            i += 1
            continue
        if c == "}":
            start = stack.pop()
            yield src[start : i + 1]
            i += 1
            continue
        i += 1


def choices_in(obj: str) -> list[dict[str, str]]:
    found = []
    for piece in iter_objects(obj):
        if "indent:" in piece.split("hintLadder")[0] and "text:" in piece:
            # Parsons blocks carry indent. Choice objects do not.
            if re.search(r"\bindent\s*:", piece[:80] if False else piece):
                # Still might be a choice if indent appears in a string. Require the property.
                if top_level_span(piece, "indent"):
                    continue
        text = read_string_prop(piece, "text")
        cid = read_string_prop(piece, "id")
        if not text or not cid:
            continue
        if top_level_span(piece, "indent"):
            continue
        correct = bool(re.search(r"\bcorrect\s*:\s*true\b", piece))
        found.append({"id": cid, "text": text, "correct": "yes" if correct else ""})
    # The walk yields outer objects too, so the exercise itself may not have text.
    # Nested choice objects are yielded. Deduplicate by id+text, preferring correct.
    uniq: dict[tuple[str, str], dict[str, str]] = {}
    for row in found:
        key = (row["id"], row["text"])
        if key not in uniq or row["correct"]:
            uniq[key] = row
    return list(uniq.values())


def parsons_lines(obj: str) -> list[str] | None:
    span = top_level_span(obj, "parsons")
    if not span:
        return None
    body = obj[span[0] : span[1]]
    sol = read_string_array(body, "solution")
    if not sol:
        return None
    blocks: dict[str, str] = {}
    for piece in iter_objects(body):
        if not top_level_span(piece, "indent"):
            continue
        bid = read_string_prop(piece, "id")
        text = read_string_prop(piece, "text")
        indent_m = re.search(r"\bindent\s*:\s*(\d+)", piece)
        if bid and text is not None and indent_m:
            blocks[bid] = f"{'    ' * int(indent_m.group(1))}{text}"
    return [blocks[i] for i in sol if i in blocks]


def trace_lines(obj: str) -> list[str] | None:
    span = top_level_span(obj, "trace")
    if not span:
        return None
    body = obj[span[0] : span[1]]
    loc = top_level_span(body, "finalLocals")
    if not loc:
        return None
    raw = body[loc[0] : loc[1]]
    pairs = re.findall(
        r"(\w+)\s*:\s*(\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`])*`)",
        raw,
    )
    if not pairs:
        return None
    return [f"{k} = {decode_string(v)}" for k, v in pairs]


def expected_stdout(obj: str) -> str | None:
    span = top_level_span(obj, "tests")
    if not span:
        return None
    body = obj[span[0] : span[1]]
    m = re.search(
        r"expectedStdout\s*:\s*(\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`])*`)",
        body,
    )
    if not m:
        return None
    return decode_string(m.group(1))


def key_ideas(obj: str) -> list[str]:
    span = top_level_span(obj, "explainBack")
    if not span:
        return []
    body = obj[span[0] : span[1]]
    return read_string_array(body, "keyIdeas") or []


def blanks(obj: str) -> list[str]:
    span = top_level_span(obj, "blanks")
    if not span:
        return []
    body = obj[span[0] : span[1]]
    return [
        decode_string(m.group(1))
        for m in re.finditer(
            r"answer\s*:\s*(\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`])*`)",
            body,
        )
    ]


def predict_code(obj: str) -> str:
    span = top_level_span(obj, "predict")
    if span:
        code = read_string_prop(obj[span[0] : span[1]], "code")
        if code:
            return code
    for name in ("trace",):
        span = top_level_span(obj, name)
        if span:
            code = read_string_prop(obj[span[0] : span[1]], "code")
            if code:
                return code
    return read_string_prop(obj, "starterCode") or ""


def canonical(kind: str, obj: str) -> str:
    picked = [c["text"] for c in choices_in(obj) if c["correct"]]
    if kind in {"predict", "mcq"} and picked:
        return picked[0]
    if kind == "parsons":
        lines = parsons_lines(obj)
        if lines:
            return "\n".join(lines)
    if kind == "trace":
        lines = trace_lines(obj)
        if lines:
            return "\n".join(lines)
    if kind == "explain":
        ideas = read_string_array(obj, "keywordRule") or key_ideas(obj)
        if ideas:
            return ", ".join(ideas)
    if kind == "completion":
        answers = blanks(obj)
        if answers:
            return "\n".join(answers)
    solution = read_string_prop(obj, "referenceSolution")
    if solution and solution.strip():
        return solution.strip("\n")
    stdout = expected_stdout(obj)
    if stdout:
        return stdout
    title = read_string_prop(obj, "title") or "this item"
    return title


def clip(text: str, limit: int) -> str:
    text = " ".join(text.split())
    if len(text) <= limit:
        return text
    cut = text[:limit].rsplit(" ", 1)[0].rstrip(".,;:")
    return f"{cut}…"


def fragment(answer: str, starter: str = "") -> str:
    lines = [ln.strip() for ln in answer.splitlines() if ln.strip()]
    if not lines:
        return answer
    starter_lines = {ln.strip() for ln in starter.splitlines() if ln.strip()}
    changed = [ln for ln in lines if ln not in starter_lines]
    pool = changed or lines
    for needle in ("print(", ".copy(", "return ", "//", "%", "range(", "int(", "json.", "for ", "if ", "with "):
        for ln in pool:
            if needle in ln and len(ln) >= 8:
                return ln
    return pool[0]


def clearer_prompt(old: str, code: str) -> str:
    if old not in {"What prints?", "What is the output of this snippet?"}:
        return old
    if re.search(r"\bwhile\b", code):
        lead = "What does this while loop print?"
    elif re.search(r"\bfor\b", code):
        lead = "What does this for loop print?"
    elif "[" in code and ":" in code:
        lead = "What does this index or slice print?"
    elif "input(" in code:
        lead = "What does this input program print?"
    elif code.strip():
        lead = "What does this code print?"
    else:
        lead = "What is the printed result?"
    if old == "What prints?":
        return lead + " Read every line, then pick the matching output."
    return lead + " Choose the output that matches a careful trace."


def build_ladder(
    kind: str,
    title: str,
    prompt: str,
    concept: str,
    answer: str,
    wrongs: list[str],
    starter: str,
) -> dict[str, str]:
    nudge = CONCEPT_NUDGE.get(concept) or f"Stay on this task only: {title}."
    clue = CONCEPT_CLUE.get(concept) or f"Apply the lesson idea to “{title}”."
    if wrongs:
        shown = "; ".join(clip(w, 70) for w in wrongs[:2])
        clue = f"{clue} Not this: {shown}."
    else:
        clue = f"{clue} {clip(prompt, 140)}"
    if kind == "explain":
        ideas = [part.strip() for part in answer.split(", ") if part.strip()]
        named = ", ".join(ideas)
        partial = f"Mention {named} when you explain “{title}”."
        full = f"{clip(prompt, 280)} A clear answer mentions {named}."
    elif kind in {"blank", "fix-bug", "modify", "completion", "parsons"}:
        partial = f"A line from this solution:\n{fragment(answer, starter)}"
        why = CONCEPT_CLUE.get(concept) or nudge
        full = f"{title}\n{why}\n\nAnswer:\n{answer}"
    elif kind == "trace":
        partial = f"When this trace ends, one binding is: {fragment(answer)}"
        why = CONCEPT_CLUE.get(concept) or nudge
        full = f"{title}\n{why}\n\nAnswer:\n{answer}"
    else:
        partial = f"The matching choice for “{title}” is:\n{answer}"
        why = CONCEPT_CLUE.get(concept) or nudge
        full = f"{title}\n{why}\n\nAnswer:\n{answer}"
    for key, text in ("nudge", nudge), ("clue", clue), ("partial", partial), ("full", full):
        if len(text.strip()) < 8:
            raise ValueError(f"short {key} for {title!r}: {text!r}")
    return {"nudge": nudge, "clue": clue, "partial": partial, "full": full}


def ts_string(text: str) -> str:
    return json.dumps(text, ensure_ascii=False)


def render_ladder(ladder: dict[str, str], indent: str) -> str:
    inner = indent + "  "
    lines = ["ladder({"]
    for key in ("nudge", "clue", "partial", "full"):
        lines.append(f"{inner}{key}: {ts_string(ladder[key])},")
    lines.append(f"{indent}}})")
    return "\n".join(lines)


def replace_prompt(obj: str, new_prompt: str) -> str:
    span = top_level_span(obj, "prompt")
    if not span:
        return obj
    return obj[: span[0]] + ts_string(new_prompt) + obj[span[1] :]


def ensure_keyword_rule(obj: str) -> str:
    if read_string_prop(obj, "kind") != "explain":
        return obj
    if top_level_span(obj, "keywordRule"):
        return obj
    ideas = key_ideas(obj)
    if len(ideas) < 2:
        return obj
    hint = re.search(r"\n[ \t]*hintLadder:", obj)
    if not hint:
        return obj
    line_start = hint.start() + 1
    indent = re.match(r"[ \t]*", obj[line_start:]).group(0)
    payload = ", ".join(ts_string(idea) for idea in ideas)
    insertion = f"{indent}keywordRule: [{payload}],\n"
    return obj[: line_start] + insertion + obj[line_start:]


def remove_shared_ladder(src: str) -> str:
    if re.search(r"hintLadder:\s*L\b", src):
        return src
    m = re.search(r"\nconst L = ladder\(", src)
    if not m:
        return src
    start = m.start()
    paren = src.find("(", m.end() - 1)
    depth = 0
    i = paren
    while i < len(src):
        if src[i] in "\"'`":
            i = skip_string(src, i)
            continue
        if src[i] == "(":
            depth += 1
        elif src[i] == ")":
            depth -= 1
            if depth == 0:
                i += 1
                if i < len(src) and src[i] == ";":
                    i += 1
                if i < len(src) and src[i] == "\n":
                    i += 1
                updated = src[:start] + "\n" + src[i:]
                return re.sub(r"\n{3,}", "\n\n", updated)
        i += 1
    raise ValueError("could not remove const L")


def process(path: Path) -> tuple[int, int]:
    src = path.read_text()
    spans = find_hint_objects(src)
    if not spans:
        return 0, 0
    # Replace from the end so earlier offsets stay valid.
    updated = 0
    for obj_start, obj_end, hint_start, hint_end in reversed(spans):
        obj = src[obj_start:obj_end]
        kind = read_string_prop(obj, "kind") or ""
        title = read_string_prop(obj, "title") or read_string_prop(obj, "id") or "this item"
        prompt = read_string_prop(obj, "prompt") or ""
        concepts = read_string_array(obj, "conceptIds") or []
        concept = concepts[0] if concepts else ""
        code = predict_code(obj)
        new_prompt = clearer_prompt(prompt, code)
        if new_prompt != prompt:
            obj = replace_prompt(obj, new_prompt)
            prompt = new_prompt
        obj = ensure_keyword_rule(obj)
        answer = canonical(kind, obj)
        wrongs = [c["text"] for c in choices_in(obj) if not c["correct"]]
        starter = read_string_prop(obj, "starterCode") or ""
        ladder = build_ladder(kind, title, prompt, concept, answer, wrongs, starter)
        # hint span was computed on the original src; re-find inside the possibly edited object.
        hint = re.search(r"hintLadder:\s*L\b", obj)
        if not hint:
            raise ValueError(f"lost hintLadder in {path.name} {title}")
        indent = re.match(r"[ \t]*", obj[: hint.start()].split("\n")[-1]).group(0)
        rendered = render_ladder(ladder, indent)
        obj = obj[: hint.start()] + "hintLadder: " + rendered + obj[hint.end() :]
        src = src[:obj_start] + obj + src[obj_end:]
        updated += 1
    src = remove_shared_ladder(src)
    path.write_text(src)
    return updated, len(spans)


def main() -> None:
    total = 0
    for path in sorted(DAYS.glob("day-*.ts")):
        day = int(path.stem.split("-")[1])
        if day in SKIP:
            continue
        updated, found = process(path)
        if updated != found:
            raise SystemExit(f"{path.name}: updated {updated} of {found}")
        print(f"{path.name}: {updated} ladders")
        total += updated
    print(f"total {total}")


if __name__ == "__main__":
    sys.exit(main())
