from pathlib import Path

root = Path("src/content/days")
repls = {
    'prompt: "Output?"': 'prompt: "What is the output of this snippet?"',
    'prompt: "Total?"': 'prompt: "What total does this snippet print?"',
    'prompt: "Predict"': 'prompt: "Predict what this snippet prints."',
}
for p in root.glob("day-*.ts"):
    text = p.read_text(encoding="utf-8")
    next_text = text
    for old, new in repls.items():
        next_text = next_text.replace(old, new)
    if next_text != text:
        p.write_text(next_text, encoding="utf-8")
        print("updated", p.name)
