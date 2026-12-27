"""Check the emitted PDF and render sheets. Expects Poppler in PATH or in the local runtime."""
import re
import shutil
import subprocess
from pathlib import Path
from PIL import Image
from pypdf import PdfReader
base=Path(__file__).resolve().parent
pdf=base.parents[1]/'pdf'/'博弈决策的森林静态对偶与路径检验的首项常数.pdf'
d=base/'tmp'/'pdfs'
d.mkdir(exist_ok=True,parents=True)
reader=PdfReader(pdf)
print('file',pdf.name, pdf.stat().st_size, 'pages',len(reader.pages))
pop=shutil.which('pdftoppm') or Path.home()/'.cache/codex-runtimes/codex-primary-runtime/dependencies/native/poppler/Library/bin/pdftoppm.exe'
text=[];internal=0;ext=0;dests=set();warnings=[]
for i,p in enumerate(reader.pages):
    s=p.extract_text() or ''
    line=re.sub(r'\s+','',s)
    if len(line)<165 or '第二十八稿' not in line or f'{i+1:02}/66' not in line:warnings.append((i+1,line[:24],line[-40:]))
    text.append(s)
    for obj in p.get('/Annots',[]):
        ann=obj.get_object()
        if '/Dest' in ann:
            internal+=1
            dest=ann['/Dest']
            if isinstance(dest,str):dests.add(dest)
        elif '/A' in ann:ext+=1
print('links',internal,ext,'named targets',len(reader.named_destinations),'flags',warnings)
print('pages sample',re.sub(r'\s+','',text[0])[:90])
print('destinations with no named target',dests-set(reader.named_destinations))
(d/'extracted.txt').write_text('\n\n====\n\n'.join(text),encoding='utf8')
assert len(reader.pages)==66 and not warnings and not (dests-set(reader.named_destinations))
subprocess.run([str(pop),'-scale-to','1150','-png',str(pdf),str(d/'p')],check=True)
for j in range(11):
    im=Image.new('RGB',(3*401,2*568),(197,212,210))
    for i in range(6):
        n=j*6+i+1
        if n>len(reader.pages):break
        pic=Image.open(d/f'p-{n:02}.png').convert('RGB')
        pic.thumbnail((396,563),Image.Resampling.LANCZOS)
        im.paste(pic,((i%3)*401,(i//3)*568))
    im.save(d/f'sheet{j}.png')
print('contact sheets rendered')
