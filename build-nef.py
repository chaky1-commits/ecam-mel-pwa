#!/usr/bin/env python3
"""NEF 엑셀(A. 분류 줄 + Number/Description) -> nef-data.json
   python build-nef.py RF_NEF_List.xlsx nef-data.json      (pip install openpyxl)"""
import sys, re, json, os, openpyxl
src, out = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'nef-data.json')
ws = openpyxl.load_workbook(src).active
cats, cur = [], None
for a, b in ws.iter_rows(min_row=2, values_only=True):
    if a is None: continue
    a = str(a).strip()
    m = re.match(r'^([A-Z])\.\s+(.+)$', a)
    if m and not b:
        cur = {'k': m.group(1), 't': m.group(2).strip(), 'items': []}; cats.append(cur); continue
    d = re.sub(r'\s+', ' ', str(b or '')).strip()
    cut = re.search(r'\s*\[원본 이미지[^\]]*\]\s*$', d)
    if cut: d = d[:cut.start()].strip()
    it = {'n': a, 'd': d}
    if cut: it['cut'] = 1
    cur['items'].append(it)
json.dump({'meta': {'src': os.path.splitext(os.path.basename(src))[0], 'items': sum(len(c['items']) for c in cats)}, 'cats': cats},
          open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(cats), 'categories', sum(len(c['items']) for c in cats), 'items')
