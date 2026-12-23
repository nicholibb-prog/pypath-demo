from pathlib import Path
# find warmup selection / adjust tomorrow / struggle
for p in Path("src").rglob("*.ts*"):
    t = p.read_text(encoding="utf-8", errors="ignore")
    if any(k in t for k in ["warmup", "dueConcepts", "adjust", "struggle", "mixWarm", "selectWarm"]):
        if "node_modules" in str(p): continue
        hits = [ln.strip()[:140] for ln in t.splitlines() if any(k in ln for k in ["warmup", "dueConcept", "adjust", "struggle", "misconception", "nextDay", "review"])]
        if hits and ("warmup" in t.lower() or "dueConcepts" in t):
            interesting = [h for h in hits if any(x in h.lower() for x in ["warm", "due", "adjust", "struggle", "mix", "select", "tomorrow"])]
            if interesting:
                print(f"\n## {p}")
                for h in interesting[:15]:
                    print(" ", h)
