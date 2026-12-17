import json
import re
from pathlib import Path

html_path = Path(r"c:\Users\user\Documents\All-in-one\aws\statistics.html")
tg_path = Path(r"c:\Users\user\Documents\All-in-one\aws\current-cohort\current-online\from-tg-group.txt")

text = html_path.read_text(encoding="utf-8")
match = re.search(r'(<script id="roster"\s+type="application/json">)(.*?)(</script>)', text, re.S)
if not match:
    raise SystemExit("roster script not found")

original = json.loads(match.group(2))
roster = json.loads(match.group(2))

lines = [line.strip() for line in tg_path.read_text(encoding="utf-8").splitlines()]
people = []
pending_name = None
for line in lines:
    if not line:
        continue
    if "@" in line:
        people.append({"name": pending_name, "email": line})
        pending_name = None
    else:
        pending_name = line

by_email = {}
for person in roster:
    email = (person.get("email") or "").strip().lower()
    if email:
        by_email.setdefault(email, []).append(person)

tagged_names = []
for item in people:
    email = item["email"].strip().lower()
    hits = by_email.get(email, [])
    if hits:
        for hit in hits:
            hit["telegramGroup"] = True
            tagged_names.append(hit["name"])
        continue
    if email == "mjbekmirzayev@gmail.com":
        found = [person for person in roster if person["name"] == "Muhammadjon Bekmirza"]
        if len(found) != 1:
            raise SystemExit("expected one Muhammadjon Bekmirza")
        found[0]["telegramGroup"] = True
        found[0]["altEmail"] = item["email"]
        tagged_names.append(found[0]["name"])
        continue
    raise SystemExit(f"unmatched {item}")

if len(tagged_names) != 16:
    raise SystemExit(f"expected 16 tagged, got {len(tagged_names)}: {tagged_names}")

# Preserve existing records; only telegram flags were added.
if len(roster) != len(original):
    raise SystemExit("roster length changed")

dumped = json.dumps(roster, ensure_ascii=False, separators=(",", ":"))
updated = text[: match.start(2)] + dumped + text[match.end(2) :]
html_path.write_text(updated, encoding="utf-8")
print("tagged:")
for name in tagged_names:
    print(" -", name)
print("wrote", html_path)
