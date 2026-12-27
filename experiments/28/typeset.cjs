const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {marked}=require(path.join(nm,'marked')), {chromium}=require(path.join(nm,'playwright'));
const kd=process.env.KATEX_HOME||'../../../.local/katex-0.16.22/package';
const katex=require(path.resolve(kd,'dist/katex.min.js'));
const read=p=>fs.readFileSync(p,'utf8').replace(/\r/g,'');
const title='博弈决策的森林静态对偶与路径检验的首项常数';
const src=read('../../markdown/'+title+'.md'),parts=src.trim().split(/\n\n(?=## )/);
assert.equal(parts.length,66);
const tmp='tmp/pdfs/';fs.mkdirSync(tmp,{recursive:true});fs.mkdirSync('../../pdf/',{recursive:true});
const css=read(kd+'/dist/katex.min.css').replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,(_,file)=>{
 const b64=fs.readFileSync(path.join(kd,'dist',file)).toString('base64');
 return 'src:url(data:font/woff2;base64,'+b64+') format("woff2")'
});
const head='<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=795"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; font-src data:; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'"><title>'+title+' · 第二十八稿</title><style>'+css+'\n'+read('typeset.css')+'</style><!-- '+read(kd+'/LICENSE')+' --><body>';
const plate='<svg class="plate" viewBox="0 0 660 127" xmlns="http://www.w3.org/2000/svg" aria-label="条件应手与分支">'+
'<text x="0" y="70" font-family="Georgia" font-size="82" fill="#13514d">28</text><line x1="125" y1="11" x2="125" y2="87" stroke="#86a7a0"/>'+
'<text x="0" y="104" font-family="Microsoft YaHei" font-size="14" letter-spacing="5" fill="#985134">研究稿</text><text x="156" y="39" font-family="Microsoft YaHei" font-size="18" font-weight="600" letter-spacing="3" fill="#19524f">博弈决策的张量几何</text><text x="156" y="74" font-size="14" letter-spacing="1" fill="#526562" font-family="Microsoft YaHei">2026 年 12 月　/　数学研究</text>'+
[[12,27],[33,27],[56,66],[78,66],[99,91]].map(([x,y])=>'<path d="M417 '+x+' C465 '+x+' 451 '+y+' 503 '+y+'" fill="none" stroke="#91aea8" stroke-width="1.65"/><circle cx="417" cy="'+x+'" r="4" fill="#18635e"/>').join('')+
[[27,14],[27,56],[66,14],[66,97],[91,56],[91,97]].map(([x,y])=>'<path d="M503 '+x+' C550 '+x+' 572 '+y+' 625 '+y+'" fill="none" stroke="#66958c" stroke-width="1.65"/>').join('')+
[27,66,91].map(x=>'<rect x="497" y="'+(x-6)+'" width="12" height="12" fill="#ab5032"/>').join('')+[14,56,97].map(x=>'<circle cx="625" cy="'+x+'" r="5" fill="#18635e"/>').join('')+'</svg>';
const fig=(label,h,body)=>'<svg class="spark" role="img" aria-label="'+label+'" viewBox="0 0 660 '+h+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
const txt=(x,y,t,color='#193f47',size=15,anchor='middle',weight=500)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-weight="'+weight+'" font-size="'+size+'" fill="'+color+'">'+t+'</text>';
const box=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const line=(x,y,xx,yy,c='#95afa8')=>'<path d="M'+x+' '+y+' L'+xx+' '+yy+'" stroke="'+c+'" stroke-width="1.4" fill="none"/>';
const clay='#99401f',sea='#095856',pale='#e6eeeb',copper='#f7e4d4',quiet='#e9edef',grey='#56656b';
function dot(x,y,t,col,r=16){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>'+txt(x,y+5,t,'white',15,'middle',600)}
const link=(x,y,a,b,c=grey)=>'<path d="M'+x+' '+y+' L'+a+' '+b+'" stroke="'+c+'" stroke-width="3.1" fill="none"/>';
const bg=(h)=>box(1,1,658,h-2,'#f4f7f5',8);
const tag=(x,y,w,label,clr=sea)=>box(x,y,w,36,clr===sea?pale:copper,4)+txt(x+w/2,y+24,label,clr,15,'middle',600);
function chain(label,a,des,highlight=-1,h=118){
 let step=552/(a.length-1),x=i=>54+step*i;
 let body=bg(h);
 for(let i=1;i<a.length;i++)body+=link(x(i-1),39,x(i),39,grey);
 a.forEach((n,i)=>{body+=dot(x(i),39,n,n[0]==='g'||n[0]==='a'||i===highlight?clay:sea,18)});
 return fig(label,h,body+txt(330,h-22,des,sea,16));
}
function stream(title,a,h=90){
 const step=640/a.length;
 let body=bg(h);
 for(let i=0;i<a.length;i++){
  let x=10+step*i;
  if(i)body+=txt(x,h/2+6,'→',grey,19);
  body+=tag(x+14,h/2-18,step-28,a[i],i===a.length-1?clay:sea);
 }
 return fig(title,h,body)
}
function route(label,items,selected,caption,pairs=[],h=112){
 let seq=items.split(' '),s=bg(h),step=Math.min(89,566/(seq.length-1)),x=i=>330+(i-(seq.length-1)/2)*step;
 for(let i=0;i<seq.length-1;i++)s+=link(x(i),38,x(i+1),38,'#91aba6');
 for(const i of pairs)s+=box(x(i)-19,14,step+38,48,'#dbebe6',10)+link(x(i),38,x(i+1),38,sea);
 for(let i=0;i<seq.length;i++)s+=dot(x(i),38,seq[i],selected.includes(i)?clay:sea,16);
 return fig(label,h,s+txt(330,h-20,caption,grey,16));
}

function rows(label,a,h=45+a.length*44){
 let s=bg(h);
 a.forEach(([t,v,hits=[],ps=[],spares=[]],k)=>{
 let y=29+k*44,words=v.split(' '),dx=Math.min(62,434/(words.length-1)),x=i=>393+(i-(words.length-1)/2)*dx;
 s+=txt(19,y+5,t,grey,15,'start',600);
 for(let i=1;i<words.length;i++)s+=line(x(i-1),y,x(i),y);
 for(let i of ps)s+=box(x(i)-18,y-18,dx+36,36,pale,8)+link(x(i),y,x(i+1),y,sea);
 for(let i=0;i<words.length;i++)s+=dot(x(i),y,words[i],hits.includes(i)?clay:spares.includes(i)?'#859e99':sea,13.5);
 });
 return fig(label,h,s+txt(330,h-14,label,grey,15));
}
function branches(){
 let s=bg(154);
 for(const y of [40,112])s+=link(211,77,345,y,'#90b8aa')+link(345,y,471,y,'#90b8aa');
 s+=tag(30,59,185,'先确定根的边缘概率')+tag(298,22,104,'条件分布')+tag(298,94,104,'条件分布')+tag(457,22,170,'沿第一条分支抽取',clay)+tag(457,94,170,'沿第二条分支抽取',clay);
 return fig('树上拼接概率',154,s);
}
function growth(){
 let s=bg(178),x=h=>73+23*h,y=v=>147-1.76*v;
 for(let j of [20,40,60])s+=line(60,y(j),599,y(j),'#cfded9')+txt(38,y(j)+5,j,grey,13);
 s+=box(x(1),y(4),x(21)-x(1),4,'#e8d5bf');
 for(let j=1;j<=21;j++)s+=link(x(j),y(2*j),x(j),y(2*j+2),sea);
 for(let j=17;j<=21;j++)s+=dot(x(j),y(3*j-4),'',clay,4);
 for(let j of [1,5,10,15,20])s+=txt(x(j),166,j,grey,14);
 s+=txt(611,165,'H',grey,15)+txt(186,31,'路径界    2H 至 2H+2',sea,16,'middle',600)+txt(188,56,'允许环    3H−4，H ≥ 17',clay,16);
 return fig('路径森林与最大度二图比较',178,s);
}
const r=(v,t,c=[],p=[])=>route(t,v,c,t,p);
const figures={
 start:()=>r('a b g c d e f','甲持有棕色旧点，乙持有青色新点',[2,5],[0,3]),
 double:()=>r('1 2 g 3 4','两个内端都能碰到 g，旧目标只扣一次',[2],[0,3]),
 glue:branches,tree:()=>rows('每一枚旧目标都是两个点对之间的一条连接',[
 ['原来的三对','a b g c d h e f',[2,5],[0,3,6]],['收缩后','甲 g 乙 h 丙',[1,3]]]),
 types:()=>rows('棕色是初始旧邻，自由数均为一',[
 ['自由对','1 2',[],[0]],['双端 I 段','g 1 2 3 4 5 h',[0,6],[2]],['II 段','g 1 2 3 4 5 6 h',[0,7],[2]]]),
 slots:()=>rows('取满两对时，五点段须碰两端，六点段可以只碰一端',[
 ['五点','1 2 3 4 5',[0,4],[0,3]],['六点','1 2 3 4 5 6',[0],[0,3],[5]]]),
 adapt:()=>rows('深色点为实际首答，框内为还要点名的边',[
 ['先得到 1','1 2 3 4 5 6 7 8',[0],[2,5]],['先得到 2','1 2 3 4 5 6 7 8',[1],[3,6]]]),
 position:()=>rows('棕色为引理保证无损的自由位置，其余位置要继续判断',[
 ['双端 I 段','1 2 3 4 5 6 7 8',[1,3,4,6]],['II 段','1 2 3 4 5 6 7 8 9',[1,4,7]]]),
 lock:()=>r('1 2 3 g z w u','右侧始终保留 g，跳过取得 z 的操作',[3,4],[4]),
 middle:()=>r('1 2 3 4 x 6 7 8 9','收到中间的 x 后，两侧各有一对不用交旧点',[4],[1,6]),
 return:()=>r('w z g 1 2 3 4 5','模拟中失去 g 后，在需要时补问第一对',[2],[3]),
 arms:()=>r('a 1 2 3 g 4 5 6 b','外侧旧点不计分，中间旧点 g 计分',[0,4,8],[1,6]),
 six:()=>r('1 2 3 4 5 6','先给 3，给 2 或 4 都会使 3 离手',[1,2,3]),
 cut:()=>r('g 1 2 x 4 5 6 7 8 h','切掉第三点，留下两条各接一个旧邻的路径',[0,3,9],[1,4,7]),
 forced:()=>rows('如果必须用棕色关系，最多只能交出一枚不同的旧点',[
 ['覆盖全部旧点','甲 g 乙 h',[1,3],[0,2]],['先让乙段交 g','甲 g 乙 h',[1,2],[1]]]),
 split:()=>rows('中间长段的两头可以分别使用不同的指定',[
 ['按段指定','g 甲 h 乙 i 丙 j',[0,2,4,6],[0,2,5]],['按点对指定','g 甲 h 左 右 i 丙 j',[0,2,5,7],[0,2,4,6]]]),
 reserve:()=>r('1 2 g 3 4 h 5 6 i','每对都有指定旧点，任取两分都至少要交出两点',[2,5,8],[0,3,6]),
 flip:()=>rows('若另一侧原来无人指定，换一端就能多收一次费用',[
 ['II 段朝左','a 1 2 3 b',[0,4],[1],[3]],['II 段朝右','a 1 2 3 b',[0,4],[2],[1]]]),
 eight:()=>r('1 2 3 4 5 6 7 8','补进第 3 和第 6 点，覆盖数由三增加到四',[2,5],[0,3,6]),
 marks:()=>rows('棕色中点计分，箭头表示这一段登记哪一端',[
 ['两侧登记','a → g ← b',[2]],['两侧向外','a ← g → b',[2]]]),
 escape:()=>r('a ← g → b','若 g 是唯一标记，两条短臂同时存在就可删点',[2]),
 odd:()=>rows('偶数时间能由匹配填充，奇数还需一项局部任务',[
 ['偶数','取 交 取 交 取 交',[1,3,5],[0,2,4]],['奇数','取 交 取 取 交 取 交',[1,4,6],[3,5]]]),
 three:()=>r('1 2 g 3 4 b','先问右对，若给 3，左对便无须再交旧点',[2,5],[0,3]),
 five:()=>r('a 1 2 g 3 4 h 5 6 i 7 8 b','先问第二对，再按所答方向决定问第一对或第四对',[0,3,6,9,12],[1,4,7,10]),
 fivepath:()=>r('g 1 2 3 4 5 h','两端各有旧邻，三轮内可独立取得两分',[0,6],[1,4]),
 center:()=>r('g 1 2 x 4 5 h','切去中点后，两对朝向切口的一端都自由',[0,3,6],[1,4]),
 walk:()=>r('1 2 g 3 4 h 5 6','先问中对。给 3 就向左，给 4 就向右',[2,5],[0,3,6]),
 twins:()=>r('1 2 g 3 4','每个双对只要得过一分，乙就能迫使甲交出 g',[2],[0,3]),
 marked:()=>r('x g 1 2','先点名 x 与 g。备用对只能贡献一次独立结算',[0,1],[2]),
 added:()=>r('x 1 2 3 4','收到 x 以后，若乙坚持给 1，甲就得交出 x',[0],[1]),
 room:()=>r('a 1 2 3 4 5 6 b','其余段向外指定，给这一段空出两枚旧邻',[0,7],[1,4]),
 tail:()=>r('1 2 g 3 4 h 5 6 i 7 8','前两对做三轮任务，倒数第二对不选，末对备用',[2,8],[0,3,9]),
 growth
};

const secs=['研究问题与结论',...parts.slice(1).map(v=>v.split('\n')[0].replace(/^## (?:[0-9.]+　)?/,'').split(' <a')[0])];
let tot=0,tags=[];
function page(raw,ix){
 let j=ix+1,queue=[];
 let s=raw.replace(/ <a id="sec-\d+"><\/a>/g,'').replace(/\$\$([\s\S]*?)\$\$|(?<!\\)\$((?:\\\$|[^$\n])+?)\$/g,(_,d,i)=>{
    let tex=(d??i).trim(),tag=tex.match(/\\tag\{([0-9]+)\}/)?.[1];
    if(tag){tags.push(+tag);tex=tex.replace(/\\tag\{\d+\}/,'');}
    let k=katex.renderToString(tex,{displayMode:d!==undefined,throwOnError:true,strict:'ignore',trust:false,output:'html'});
    queue.push(i===undefined?'<div class="eq"><div class="formula">'+k+'</div>'+(tag?'<span class="eqn">('+tag+')</span>':'')+'</div>':k);tot++;return 'TGXQ'+queue.length+'TTZ';
 });
 s=s.replace(/(TGXQ\d+TTZ)([，。、？！])/g,'<span style="white-space:nowrap">$1$2</span>');
 let h=marked.parse(s,{gfm:true}).replace(/<p>(TGXQ\d+TTZ)<\/p>/g,(_,t)=>t).replace(/TGXQ(\d+)TTZ/g,(_,v)=>queue[v-1])
 .replace(/<h3>(?=(定理|引理|命题|推论|定义|算法))/g,'<h3 class="law">')
 .replace(/<a href="https/g,'<a target="_blank" rel="noreferrer" href="https');
 if(j===1)h=plate+h.replace(title,'博弈决策的森林静态对偶<br>与路径检验的首项常数');
 h=h.replace(/<!--([a-z]+)-->/g,(_,v)=>figures[v]());
 assert(!h.includes('TGXQ')&&!h.includes('$'));
 return '<section id="sec-'+j+'"><header><b>博弈决策的张量几何　/　第二十八稿</b><span>'+secs[ix]+'</span></header><article>'+h+'</article><footer><a href="#sec-2">'+(j===1?'数学研究　·　阅读目录':title)+'</a><b>'+String(j).padStart(2,'0')+' <small> / 66</small></b></footer></section>';
}
const base=head+parts.map(page).join('\n')+'</body></html>';
assert.deepEqual(tags,Array.from({length:77},(_,i)=>i+1));
fs.writeFileSync(tmp+'unscaled.html',base);
console.log('manuscript',parts.length,tot,tags.length);
if(process.argv.includes('--check'))process.exit();
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,timeout:20000,args:['--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--disable-extensions']});
 try{
 const p=await b.newPage({viewport:{width:1050,height:1220},offline:true});p.setDefaultTimeout(24000);
 const issues=[];p.on('pageerror',e=>issues.push(e.message));p.on('request',r=>{if(r.url().startsWith('http'))issues.push(r.url())});
 await p.emulateMedia({media:'print'});
 await p.goto(url.pathToFileURL(path.resolve(tmp+'unscaled.html')).href);await p.evaluate(()=>document.fonts.ready);
 const stats=await p.evaluate(()=>{
 const sel=(x,s)=>Array.from(x.querySelectorAll(s)), out=[];
 for(const [i,el] of sel(document,'section').entries()){
   let a=el.querySelector('article');
   let room=el.querySelector('footer').getBoundingClientRect().top-a.getBoundingClientRect().top-17;
   function fit(v){
     a.style.fontSize=(15.3+v*4.15).toFixed(2)+'px';
     a.style.lineHeight=(1.67+v*.23).toFixed(3);
     for(let e of sel(a,'.eq')){
       const f=e.querySelector('.formula');f.style.fontSize='100%';f.style.width='max-content';f.style.maxWidth='none';
       let w=f.getBoundingClientRect().width,max=e.getBoundingClientRect().width-(e.querySelector('.eqn')?86:4);
       if(w>max)f.style.fontSize=(98*max/w).toFixed(2)+'%';
     }
     return a.getBoundingClientRect().height
   }
   let lo=0,hi=1;for(let j=0;j<9;j++){let v=(lo+hi)/2;if(fit(v)<=room)lo=v;else hi=v;}
   let tall=fit(lo),scale=Math.min(1,...sel(a,'.formula').map(z=>parseFloat(z.style.fontSize)/100));
   const overflow=sel(a,'p,td,th,.eq,li').filter(e=>e.scrollWidth>e.clientWidth+3).map(v=>v.innerText.slice(0,35));
   out.push({page:i+1,fill:Math.round(tall/room*100),font:a.style.fontSize,scale,margin:Math.round(room-tall),overflow});
 }
 return out;
 });
 const html=await p.content();
 fs.writeFileSync(title+'.html',html);
 fs.writeFileSync(tmp+'layout.json',JSON.stringify(stats,null,2));
 const warn=stats.filter(o=>o.margin<0||o.scale<.9||o.fill<84||o.overflow.length);
 console.log('layout checks',JSON.stringify(warn),'issues',issues);
 assert(!issues.length);assert(!stats.some(a=>a.overflow.length||a.margin<0||a.scale<.8));
 await p.pdf({path:'../../pdf/'+title+'.pdf',printBackground:true,preferCSSPageSize:true,tagged:true,outline:true});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
