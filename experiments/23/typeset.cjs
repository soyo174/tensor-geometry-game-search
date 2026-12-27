const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {marked}=require(path.join(nm,'marked')), {chromium}=require(path.join(nm,'playwright'));
const kd=process.env.KATEX_HOME||'../../../.local/katex-0.16.22/package';
const katex=require(path.resolve(kd,'dist/katex.min.js'));
const read=p=>fs.readFileSync(p,'utf8').replace(/\r/g,'');
const title='博弈决策的末轮公式与一般图的检验上界';
const src=read('../../markdown/'+title+'.md'),parts=src.trim().split(/\n\n(?=## )/);
assert.equal(parts.length,44);
const tmp='tmp/pdfs/';fs.mkdirSync(tmp,{recursive:true});fs.mkdirSync('../../pdf/',{recursive:true});
const css=read(kd+'/dist/katex.min.css').replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,(_,file)=>{
 const b64=fs.readFileSync(path.join(kd,'dist',file)).toString('base64');
 return 'src:url(data:font/woff2;base64,'+b64+') format("woff2")'
});
const head='<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=795"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; font-src data:; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'"><title>'+title+' · 第二十三稿</title><style>'+css+'\n'+read('typeset.css')+'</style><!-- '+read(kd+'/LICENSE')+' --><body>';
const plate='<svg class="plate" viewBox="0 0 660 127" xmlns="http://www.w3.org/2000/svg" aria-label="条件应手与分支">'+
'<text x="0" y="70" font-family="Georgia" font-size="82" fill="#13514d">23</text><line x1="125" y1="11" x2="125" y2="87" stroke="#86a7a0"/>'+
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

function turn(){return fig('首轮量词与后继检验',116,bg(116)+line(164,58,290,32)+line(164,58,290,84)+line(364,32,510,58)+line(364,84,510,58)+tag(25,40,156,'先选一条边')+tag(252,14,148,'乙给左端',clay)+tag(252,66,148,'乙给右端',clay)+tag(476,40,156,'检验同一批目标'))}
function cost(){return stream('取得及清除时长',['独立持有 I','得到端点 z','交出在手邻点','到达独立集'])}
function surplus(){
 let b=bg(163);
 for(let i=0;i<2;i++){
    let x=248+i*164;
    b+=link(x,36,x-82,108)+link(x,36,x+82,108);
 }
 for(let i=0;i<2;i++)b+=dot(248+i*164,36,'旧',clay,18);
 for(let i=0;i<3;i++)b+=dot(166+i*164,108,'邻',sea,18);
 return fig('两枚在手旧目标同时排除三个邻点',163,b+txt(330,149,'覆盖外保住两点，覆盖内就会空出三点。',sea,15))
}
function project(){return stream('保住旧目标并抑制它们的邻点',['保住 D','略过区域内取得','外部照原计划'])}
function star(){
 let b=bg(148);
 for(let [x,y] of [[58,74],[252,34],[252,114]])b+=link(159,74,x,y);
 b+=dot(159,74,'c',sea,19)+dot(58,74,'a',clay,19)+dot(252,34,'b',sea,19)+dot(252,114,'d',sea,19);
 return fig('三叶星只有叶 a 初归甲',148,b+line(327,23,327,125)+tag(360,28,270,'普通合格覆盖　a、c')+tag(360,84,270,'独立合格覆盖　a、b、d',clay))
}
function twig(isSix){
 let b=bg(160),p=isSix?'abgcd':'axgub',f=isSix?2:1;
 for(let i=0;i<4;i++)b+=link(74+i*128,43,202+i*128,43);
 b+=link(74+f*128,43,74+f*128,117,clay);
 for(let i=0;i<5;i++)b+=dot(74+i*128,43,p[i],(isSix?i===2:!(i%2))?clay:sea,18);
 b+=dot(74+f*128,117,isSix?'z':'w',isSix?sea:grey,18);
 return fig(isSix?'五点路径中点加一片新叶':'五点目标路径与首步来源 w',160,b+
      txt(isSix?165:423,110,isSix?'棕色旧点初归甲':'灰点不计分，首步可点 xw',grey,15)+
      txt(isSix?494:423,isSix?120:135,isSix?'最后还可点 gz':'旧目标为 a、g、b',clay,15))
}
function six(){return twig(true)}
function double(){return twig(false)}
function two(){return fig('两个最小颜色各自补一个邻点',122,bg(122)+line(207,61,320,33)+line(207,61,320,89)+line(401,33,554,33)+line(401,89,554,89)+tag(24,43,185,'一个失败分量')+tag(257,15,175,'遗漏第一处',clay)+tag(257,71,175,'遗漏第二处',clay)+tag(498,15,138,'补一点')+tag(498,71,138,'补一点'))}
function pathfour(){
 let b=bg(155);
 for(let j=0;j<2;j++){
  let y=44+j*65;
  for(let i=0;i<3;i++)b+=link(75+i*99,y,174+i*99,y,(j?i===0:i===2)?clay:'#90ada8');
  for(let i=0;i<4;i++)b+=dot(75+i*99,y,i+1,(j?i===2:i===1)?clay:sea,18);
  b+=tag(432,y-18,192,j?'得 3，点 1 与 2':'得 2，点 3 与 4',clay)
 }
 return fig('四点路径必须保留两个端点',155,b)
}
function copies(){
 let b=bg(159);
 for(let i=0;i<3;i++){
   let y=31+i*48;
   b+=link(160,y,412,y,sea)+dot(160,y,'abc'[i],clay,17)+dot(412,y,['x₁','x₂','u'][i],sea,17)
 }
 b+=dot(160,79,'b',clay,17)+txt(70,85,'旧目标',clay,16)+txt(539,57,'新增点两份',sea,15)+txt(539,134,'普通点一份',sea,15);
 return fig('给可能加进起点的点两份匹配',159,b)
}
function charge(){
 return fig('旧目标清除发生在收到新目标以前',140,bg(140)+link(136,45,515,45)+dot(144,45,'1',sea,19)+dot(515,45,'2',clay,19)+txt(144,89,'较早交出旧目标 y',sea,16)+txt(515,89,'后来收到新目标 z',clay,16)+txt(330,121,'匹配边 yz 只占用一次清除和一次取得。',grey,15))
}
function leaf(){return stream('覆盖等号逼出诱导匹配',['v 只有一邻点','删去 u 的闭邻域','添回叶边 uv'])}
function augment(){
 let b=bg(149);
 for(let [i,n] of [[0,'p'],[1,'u'],[2,'v'],[3,'q']]){
   if(i)b+=link(106+(i-1)*149,53,106+i*149,53,i===2?sea:clay);
 }
 for(let i=0;i<4;i++)b+=dot(106+i*149,53,'puvq'[i],(i===0||i===3)?clay:sea,18);
 return fig('匹配边两侧都有外接邻点',149,b+txt(330,113,'只从 u、v 选一个点，不能同时覆盖两端的外接边。',sea,16))
}
function roots(){
 let b=bg(167);
 for(let c of [116,330,544]){
   let col=c===544?'#9badaa':sea;
   for(let i of [-1,1]){
     let x=c+48*i;b+=line(c,25,x,65,col);
     for(let j of [-1,1])b+=line(x,65,x+22*j,107,col)+dot(x+22*j,107,'',col,8);
     b+=dot(x,65,'',col,9)
   }
   b+=dot(c,25,'',col,10)
 }
 return fig('三棵三层树，取齐两棵共有十四点',167,b+txt(330,150,'图中线条表示祖先关系。博弈图连边取互不可比的点。',grey,15))
}
function contrast(){
 let b=bg(124);
 for(let [i,s,u] of [[0,'四点路径','补哪两个点'],[1,'六点树','何时能再取一分'],[2,'不可比图','要同时保留多少点']]){
 let x=112+218*i;
 b+=txt(x,41,s,sea,18,'middle',600)+txt(x,88,u,grey,15);if(i<2)b+=line(x+109,25,x+109,100)
 }
 return fig('三个例子的检验问题',124,b)
}
const figures={turn,cost,surplus,project,star,six,two,pathfour,copies,double,charge,leaf,augment,roots,contrast};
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
 if(j===1)h=plate+h.replace(title,'博弈决策的末轮公式<br>与一般图的检验上界');
 h=h.replace(/<!--([a-z]+)-->/g,(_,v)=>figures[v]());
 assert(!h.includes('TGXQ')&&!h.includes('$'));
 return '<section id="sec-'+j+'"><header><b>博弈决策的张量几何　/　第二十三稿</b><span>'+secs[ix]+'</span></header><article>'+h+'</article><footer><a href="#sec-2">'+(j===1?'数学研究　·　阅读目录':title)+'</a><b>'+String(j).padStart(2,'0')+' <small> / 44</small></b></footer></section>';
}
const base=head+parts.map(page).join('\n')+'</body></html>';
assert.deepEqual(tags,Array.from({length:62},(_,i)=>i+1));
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
