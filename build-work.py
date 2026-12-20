#!/usr/bin/env python3
"""Work 엑셀(Reg·ATA·Date·Title·sub title·Malfunction·Mel/Cat/Due·Corrective Action·Actual Work·Remark·Part Change·link to A320Fault)
   -> work-data.json  (기체별)        python build-work.py Work.xlsx work-data.json     (pip install openpyxl)"""
import sys, re, json, os, datetime, collections, openpyxl
src, out = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'work-data.json')
ws = openpyxl.load_workbook(src, data_only=True).active
H = [str(c.value or '').strip() for c in ws[1]]
ix = {h: i for i, h in enumerate(H)}
def g(r, k):
    v = r[ix[k]] if k in ix else None
    if v is None: return ''
    if isinstance(v, datetime.datetime): return v.strftime('%Y-%m-%d')
    v = str(v).replace('\\n', '\n')          # 앱에서 내보낸 글자 그대로의 \n 을 줄바꿈으로
    v = re.sub(r'[ \t]+', ' ', v)
    return re.sub(r'\n\s*\n+', '\n', v).strip()
regs = collections.OrderedDict(); n = 0
for r in ws.iter_rows(min_row=2, values_only=True):
    reg = re.sub(r'\D', '', g(r, 'Reg'))
    if not reg: continue
    rec = {'a': g(r, 'ATA'), 'd': g(r, 'Date'), 't': g(r, 'Title'), 's': g(r, 'sub title'), 'm': g(r, 'Malfunction'),
           'mel': g(r, 'Mel/Cat/Due'), 'c': g(r, 'Corrective Action'), 'w': g(r, 'Actual Work'),
           'r': g(r, 'Remark'), 'p': g(r, 'Part Change'), 'f': g(r, 'link to A320Fault')}
    regs.setdefault(reg, []).append({k: v for k, v in rec.items() if v})
    n += 1
json.dump({'meta': {'src': os.path.splitext(os.path.basename(src))[0], 'rows': n}, 'regs': regs},
          open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(n, 'records', {k: len(v) for k, v in regs.items()})
