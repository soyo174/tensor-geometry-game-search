"""仅嵌入复算所得目标统计，生成不依赖网络的实验页。"""
import json
from pathlib import Path

root=Path(__file__).resolve().parent
four=json.loads((root/'four.json').read_text(encoding='utf8'))
rows=four['by_size']
assert len(rows)==23 and sum(r['down'] for r in rows)==764
tpl=(root/'explorer.tpl').read_text(encoding='utf8')
assert tpl.count('__DATA__')==1
(root/'联合检验阶数实验.html').write_text(
    tpl.replace('__DATA__',json.dumps(rows,separators=(',',':'))),encoding='utf8',newline='\n')
