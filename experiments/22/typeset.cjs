const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {marked}=require(path.join(nm,'marked')), {chromium}=require(path.join(nm,'playwright'));
const kd=process.env.KATEX_HOME||'../../../.local/katex-0.16.22/package';
const katex=require(path.resolve(kd,'dist/katex.min.js'));
const read=p=>fs.readFileSync(p,'utf8').replace(/\r/g,'');
const title='博弈决策的周期费用与联合检验的指数下界';
const src=read('../../markdown/'+title+'.md'),parts=src.trim().split(/\n\n(?=## )/);
assert.equal(parts.length,42);
const tmp='tmp/pdfs/';fs.mkdirSync(tmp,{recursive:true});fs.mkdirSync('../../pdf/',{recursive:true});
const css=read(kd+'/dist/katex.min.css').replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,(_,file)=>{
 const b64=fs.readFileSync(path.join(kd,'dist',file)).toString('base64');
 return 'src:url(data:font/woff2;base64,'+b64+') format("woff2")'
});
const head='<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=795"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; font-src data:; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'"><title>'+title+' · 第二十二稿</title><style>'+css+'\n'+read('typeset.css')+'</style><!-- '+read(kd+'/LICENSE')+' --><body>';
const plate='<svg class="plate" viewBox="0 0 660 127" xmlns="http://www.w3.org/2000/svg" aria-label="条件应手与分支">'+
'<text x="0" y="70" font-family="Georgia" font-size="82" fill="#13514d">22</text><line x1="125" y1="11" x2="125" y2="87" stroke="#86a7a0"/>'+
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

function choice(){
 return fig('首选固定，后续分别检验',131,bg(131)+line(150,66,270,32)+line(150,66,270,99)+line(370,32,500,32)+line(370,99,500,99)+tag(22,48,150,'同一首选')+tag(244,14,140,'收到左端',clay)+tag(244,81,140,'收到右端',clay)+tag(461,14,176,'逐目标核验延拓')+tag(461,81,176,'逐目标核验延拓'))
}
function pairs(){return chain('配对路径的三个中心对和两个共享旧点',['L₁','R₁','g₁','L₂','R₂','g₂','L₃','R₃'],'蓝绿为中心，棕色为共享旧点，私有叶从略。')}
function blocks(){
 let b=bg(124);
 for(let i=0;i<6;i++){
  let x=68+105*i,c=i<2?sea:i===2?clay:sea;
  if(i)b+=link(x-70,39,x-30,39,i===2||i===3?'#ccd3d1':c);
  b+=box(x-34,20,68,38,i===2?copper:pale,6)+dot(x-14,39,'L',c,12)+dot(x+14,39,'R',c,12);
  if(i)b+=dot(x-52,39,'',i===2||i===3?'#b3bfbe':clay,6);
 }
 b+=line(278,20,278,7,clay)+box(273,2,10,10,clay,3);
 return fig('无标记的两段与有私叶标记的一对',124,b+txt(120,96,'可用，两对',sea)+txt(278,96,'有标记',clay)+txt(489,96,'可用，三对',sea))
}
function gap(){
 let b=bg(144);
 for(let i=0;i<5;i++){
  let x=88+120*i;
  b+=box(x-40,46,80,44,quiet,7)+txt(x,73,'第 '+(i+1)+' 对',grey,14);
  let s=i<3?1:-1,t=x+s*52;
  b+=link(x+18*s,32,t,32,i===2||i===3?clay:sea)+txt(t,38,s==1?'›':'‹',i===2||i===3?clay:sea,29);
 }
 for(let i=0;i<6;i++)b+=dot(28+120*i,68,''+i,i===3?clay:sea,14);
 return fig('空隙三是唯一的相向处',144,b+txt(330,121,'固定空隙 3，前三对给右端，后两对给左端。',sea,16))
}
function share(){
 let b=bg(120);
 b+=link(220,43,440,43)+box(35,21,224,44,pale,7)+box(405,21,220,44,pale,7)+dot(331,43,'g',clay);
 return fig('相邻段的节省扣给右侧',120,b+txt(145,49,'左段的最右中心',sea,16)+txt(515,49,'右段的最左中心',sea,16)+txt(330,100,'同一枚旧点只交一次，将这一轮记入右段的左端折扣。',clay))
}
function last(){return chain('双对相向时无法留下末轮边',['L₁','R₁','g₁','L₂','R₂'],'防守只给 R₁ 与 L₂，余下 L₁、g₁、R₂ 互不相邻。')}
function small(){
 let b=bg(119);
 Array.from('XYXYXYXYXYYY').forEach((c,i)=>{let x=23+52*i;
 b+=box(x,14,43,61,c==='X'?pale:copper,6)+txt(x+21,38,c,c==='X'?sea:clay,18,'middle',650)+txt(x+21,62,c==='X'?'2,6':'3,4',grey,13)+txt(x+21,100,i+1,grey,14)});
 return fig('十二对的费用次序',119,b)
}
const examples=JSON.parse(read('walks.json'));
function triangle(){
 let rows=examples[0].intervals,b=bg(352),x=i=>78+48*i;
 for(let i=0;i<12;i++){
  b+=txt(x(i),25,i+1,grey,13)+txt(27,54+26*i,i+1,grey,13);
  rows[i].forEach((v,k)=>{
   let j=i+k,y=37+i*26,c=v%2?clay:sea;
   b+=box(x(j)-22,y,44,23,v%2?clay:('rgb('+(246-3*v)+','+(252-2*v)+','+(249-2*v)+')'),3)+txt(x(j),y+17,v,v%2?'white':sea,15,'middle',600)
  })
 }
 b+=txt(62,270,'77 段偶数',sea,18,'start',600)+txt(62,301,'1 段奇数',clay,18,'start',600);
 return fig('十二对费用串的全部七十八个区间',352,b)
}
function hist(){
 let b=bg(171);
 for(let i=0;i<8;i++){let v=examples[0].histogram[String(i+8)]||0,c=i===7?clay:sea,x=32+i*77;
 b+=box(x,118-v*22,50,v*22,c,2)+txt(x+25,110-v*22,v,c,15)+txt(x+25,142,i+8,grey,14)}
 return fig('横向为末轮前已用轮数，柱高为分支条数',171,b+txt(330,163,'末轮前已用轮数　/　相应的应答分支数',grey,13))
}
function period(){
 let b=bg(140);
 for(let i=0;i<5;i++){
  let x=18+127*i,is=i%2===0;
  if(i)b+=link(x-18,52,x,52,grey);
  b+=box(x,16,108,72,is?pale:copper,7)+txt(x+54,42,is?'X':'Y',is?sea:clay,20,'middle',600)+txt(x+54,69,is?'p　4p':'2p+1　3p',grey,15)
 }
 return fig('两种字母以相反起始交替',140,b+txt(330,119,'内部折扣与 Y 左端多出的一轮必须同时追踪。',sea,16))
}
function endpair(){
 let b=bg(127);
 for(let i=0;i<7;i++){let x=20+75*i,t=['X','Y','X','…','Y','X','Y'][i];
 b+=box(x,21,60,41,t==='Y'?copper:pale,6)+txt(x+30,48,t,t==='Y'?clay:sea,17)}
 b+=box(554,21,77,41,clay,6)+txt(592,48,'Z','white',18,'middle',650)+txt(272,98,'交替前缀 U，共 m 对',sea,16)+txt(592,98,'末端',clay,16);
 return fig('长交替段的右端另接一对',127,b)
}
function hub(){
 let b=bg(183),h=330;
 for(let p of [0,1])for(let i=0;i<5;i++){
  let x=61+p*339+50*i,y=115;
  if(i)b+=link(x-38,y,x-12,y);
  if(i!==2)b+=line(h,32,x,y,'#7a9f9a');
  b+=dot(x,y,['L','R','g','L','R'][i],i===2?clay:sea,14)
 }
 b+=dot(h,32,'z',clay,19)+txt(160,162,'第一条链',grey)+txt(500,162,'第二条链',grey);
 return fig('公共旧点只连接各链的中心',183,b)
}
function arithmetic(){return stream('小费用对的两条处理路径',['检查对费','多则重选目标','少则限制树路'])}
function cuts(){
 let b=bg(148);
 for(let i=0;i<2;i++){
   let x=175+i*310;
   b+=line(330,21,x,71)+line(x,71,x-97,122)+line(x,71,x+97,122)+dot(x,71,i?'':'×',i?sea:clay,15)+dot(x-97,122,'',sea,10)+dot(x+97,122,'',sea,10);
 }
 return fig('删去一处低费用询问留下至多三个部分',148,b+dot(330,21,'',sea,14)+txt(502,30,'每次向右至少花 p 轮',grey,13))
}
const figures={choice,pairs,blocks,gap,share,last,small,triangle,hist,period,endpair,hub,arithmetic,cuts};
fs.writeFileSync('intervals.svg',triangle().replace('<svg ','<svg style="font-family:Microsoft YaHei,Arial,sans-serif" xmlns="http://www.w3.org/2000/svg" ' )+'\n');

const secs=['研究问题与结论',...parts.slice(1).map(v=>v.split('\n')[0].replace(/^## (?:[0-9.]+　)?/,'').split(' <a')[0])];
let tot=0,tags=[];
function page(raw,ix){
 let j=ix+1,queue=[];
 raw=raw.replace('![十二对的全部区间费用](../experiments/22/intervals.svg)','<!--triangle-->');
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
 if(j===1)h=plate+h.replace(title,'博弈决策的周期费用<br>与联合检验的指数下界');
 h=h.replace(/<!--([a-z]+)-->/g,(_,v)=>figures[v]());
 assert(!h.includes('TGXQ')&&!h.includes('$'));
 return '<section id="sec-'+j+'"><header><b>博弈决策的张量几何　/　第二十二稿</b><span>'+secs[ix]+'</span></header><article>'+h+'</article><footer><a href="#sec-2">'+(j===1?'数学研究　·　阅读目录':title)+'</a><b>'+String(j).padStart(2,'0')+' <small> / 42</small></b></footer></section>';
}
const base=head+parts.map(page).join('\n')+'</body></html>';
assert.deepEqual(tags,Array.from({length:52},(_,i)=>i+1));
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
