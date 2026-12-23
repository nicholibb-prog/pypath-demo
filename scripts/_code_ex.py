from pathlib import Path
import re
for day in [7, 21, 30]:
    t = Path(f"src/content/days/day-{day:02d}.ts").read_text(encoding="utf-8")
    print(f"\n===== DAY {day} code exercises =====")
    # find blank/fix-bug/modify with id and title
    for m in re.finditer(r'id:\s*"(d[^"]+)"[\s\S]*?kind:\s*"(blank|fix-bug|modify|completion)"[\s\S]*?title:\s*"([^"]+)"', t):
        print(f"  {m.group(2)} {m.group(1)}: {m.group(3)}")
    # starter snippets
    for m in re.finditer(r'id:\s*"(d[^"]+)"[\s\S]*?kind:\s*"(blank|fix-bug)"[\s\S]*?starterCode:\s*`([^`]{0,120})`', t):
        print(f"  starter {m.group(1)}: {m.group(3)[:80]!r}")
    for m in re.finditer(r'id:\s*"(d[^"]+)"[\s\S]*?kind:\s*"(blank|fix-bug)"[\s\S]*?starterCode:\s*"([^"]{0,120})"', t):
        print(f"  starterQ {m.group(1)}: {m.group(3)[:80]!r}")
    for m in re.finditer(r'referenceSolution:\s*"([^"]+)"', t):
        print(f"  ref: {m.group(1)[:90]}")
