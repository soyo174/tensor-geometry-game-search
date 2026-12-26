"""将精确逆推表嵌入离线页。"""
from pathlib import Path
import json

root = Path(__file__).resolve().parent
template = (root/'explorer.tpl').read_text(encoding='utf8')
rows = json.loads((root/'cycles.json').read_text(encoding='utf8'))
assert template.count('__CYCLES__')==1 and [a['m'] for a in rows]==[1,2,3]
data = json.dumps(rows,separators=(',',':'),ensure_ascii=True)
(root/'阶数与反先实验.html').write_text(template.replace('__CYCLES__',data),encoding='utf8',newline='\n')
