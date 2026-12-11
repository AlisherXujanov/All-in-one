import zipfile
import xml.etree.ElementTree as ET

path = r"c:\Users\user\Downloads\Telegram Desktop\xalqaroga login to'liq(1).docx"
with zipfile.ZipFile(path) as z:
    xml = z.read("word/document.xml")

root = ET.fromstring(xml)
ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
rows = []
for tr in root.findall(".//w:tr", ns):
    cells = []
    for tc in tr.findall("./w:tc", ns):
        texts = [t.text or "" for t in tc.findall(".//w:t", ns)]
        cells.append("".join(texts).strip())
    if any(cells):
        rows.append(cells)

for i, r in enumerate(rows, 1):
    print(f"{i}\t" + "\t".join(r))
