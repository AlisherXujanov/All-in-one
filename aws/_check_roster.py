import json
import re
from pathlib import Path

text = Path(r"c:\Users\user\Documents\All-in-one\aws\statistics.html").read_text(encoding="utf-8")
match = re.search(r'<script id="roster"\s+type="application/json">(.*?)</script>', text, re.S)
roster = json.loads(match.group(1))
tagged = [p for p in roster if p.get("telegramGroup")]
print("roster", len(roster))
print("tagged", len(tagged))
print("online", sum(1 for p in roster if p.get("online")))
for p in tagged:
    print(p["name"], p.get("email"), p.get("altEmail"), p.get("foundation"))
assert "online-samarkand-telegram-group" in text
assert 'data-value="online-samarkand-telegram-group"' in text
print("filter present")
