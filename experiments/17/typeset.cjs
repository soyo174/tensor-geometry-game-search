const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {marked}=require(path.join(nm,'marked')), {chromium}=require(path.join(nm,'playwright'));
const kd=process.env.KATEX_HOME||'../../../.local/katex-0.16.22/package';
const katex=require(path.resolve(kd,'dist/katex.min.js'));
const read=p=>fs.readFileSync(p,'utf8').replace(/\r/g,'');
const title='博弈决策的策略空间形变与主动权';
const src=read('../../markdown/'+title+'.md'),parts=src.trim().split(/\n\n(?=## )/);
assert.equal(parts.length,42);
const tmp='tmp/pdfs/';fs.mkdirSync(tmp,{recursive:true});fs.mkdirSync('../../pdf/',{recursive:true});
const css=read(kd+'/dist/katex.min.css').replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,(_,file)=>{
 const b64=fs.readFileSync(path.join(kd,'dist',file)).toString('base64');
 return 'src:url(data:font/woff2;base64,'+b64+') format("woff2")'
});
const head='<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=795"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; font-src data:; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'"><title>'+title+' · 第十七稿</title><style>'+css+'\n'+read('typeset.css')+'</style><!-- '+read(kd+'/LICENSE')+' --><body>';
const plate='<svg class="plate" viewBox="0 0 660 127" xmlns="http://www.w3.org/2000/svg" aria-label="合格承诺、应手与延拓">'+
'<text x="0" y="70" font-family="Georgia" font-size="82" fill="#13514d">17</text><line x1="125" y1="11" x2="125" y2="87" stroke="#86a7a0"/>'+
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
function wedge(){
 let s=box(1,1,658,164,'#f4f7f5',6)
 for(let i=0;i<3;i++){
   let a=108+220*i;
   s+=txt(a,25,['开始','乙交出 1','乙交出 3'][i],sea,16,'middle',700)+
   link(a-60,100,a,53,i==1?sea:grey)+link(a+60,100,a,53,i==0?clay:grey)+
   dot(a,53,1,i==1?sea:clay)+dot(a-60,100,2,sea)+dot(a+60,100,3,i==2?sea:clay)+
   txt(a,147,['甲可点名 13','乙可点名 12','甲可保留 2 和 3'][i],grey);
   if(i<2)s+=line(a+110,19,a+110,148)
 }
 return fig('三个位置，绿色归甲、棕色归乙。两种应手只有一种能用边迫使甲让步。',193,s+txt(330,187,'青色为甲　　棕色为乙　　线段表示可点名的位置对',grey,14));
}
function diamond(){
 const label=(x,y,t)=>box(x-61,y-17,122,34,pale,5)+txt(x,y+6,t,sea,17,'middle',600);
 return fig('原有 a，在两种应手后分别增加 b 或 c',109,
  line(135,55,310,21)+line(135,55,310,88)+line(360,21,533,55)+line(360,88,533,55)+
  label(86,55,'原有  {a}')+label(326,21,'{a, b}')+label(326,88,'{a, c}')+
  box(493,38,161,34,copper,4)+txt(574,60,'共同保住  {a}',clay,16));
}
function cones(){
 let s=box(0,0,660,139,'#f6f8f7',6)+line(326,12,326,127);
 for(let i=0;i<4;i++){
  let x=53+i*71;
  if(i<3)s+=link(x,69,x+71,69,'#ce8b63');
 }
 for(let i=0;i<4;i++)s+=dot(53+i*71,69,i+1,clay)+dot(384+i*70,69,i+1,i?sea:clay);
 s+=txt(162,25,'四项依次变强',grey,15)+txt(493,25,'四项相互独立',grey,15)+txt(162,120,'阻断 1 排除四项，最多新增 0 项',clay,15)+txt(493,120,'阻断 1 只排除它自己，最多新增 3 项',sea,15);
 return fig('同为四项，链上为零，独立时为三',139,s)
}
function pairgame(){
 const node=(x,y,t,col=sea,bg=pale,w=130)=>box(x-w/2,y-17,w,34,bg,4)+txt(x,y+5,t,col,15,'middle',600);
 return fig('乙点名后甲选择让出哪个位置，乙放行后甲还有三种选择',188,
  line(90,94,235,24)+line(90,94,235,127)+line(235,24,521,24)+
  [74,124,171].map(y=>line(235,127,512,y)).join('')+
  node(73,94,'乙先行动',clay,copper,114)+node(241,24,'点名甲的一条边',clay,copper,153)+node(241,127,'放行',clay,copper,153)+
  node(518,24,'甲选择交出哪一个端点',sea,pale,264)+node(518,74,'甲维持原状',sea,pale,264)+node(518,124,'甲主动交出自己的一个点',sea,pale,264)+node(518,171,'甲点名乙的边，乙选择端点',sea,pale,264))
}
function pathfive(){
 let s=box(0,0,660,184,'#f3f7f5',6);
 for(let i=0;i<3;i++){
  let y=32+i*59;
  s+=txt(24,y+5,['脱险','稳住一轮','稳住两轮'][i],grey,15,'start',600);
  for(let j=0;j<4;j++)s+=link(160+j*79,y,239+j*79,y,i==2&&j==0||i>0&&j==3?clay:'#b7c8c1');
  for(let j=0;j<5;j++)s+=dot(160+j*79,y,j+1,(i==0&&j%2==0||i==1&&j==0)?sea:'#9b5637',17);
  s+=txt(563,y+5,['交出 2 点','交出 4 点','交出 5 点'][i],grey,16);
 }
 return fig('三种保留集和最低删除数',211,s+txt(330,205,'准备结束时，青色是甲保留的位置，棕色是交出的位置。',grey,14))
}
function curve(){
 const arr=JSON.parse(read('components.json')).curve;
 const xx=x=>55+14.35*x,yy=y=>159-1.99*(y-32);
 let s=box(1,0,658,198,'#f6f8f7',4)+txt(15,20,'准备轮数',grey,14,'start')+txt(629,20,'横轴为连续兑现轮数',grey,14,'end');
 for(let k of [32,48,64,80])s+=line(55,yy(k),629,yy(k),'#c9d9d4')+txt(32,yy(k)+5,k,grey,13);
 s+='<polyline fill="none" stroke="'+sea+'" stroke-width="2.7" points="'+arr.map((v,i)=>xx(i)+','+yy(v)).join(' ')+'"/>';
 s+=arr.map((v,i)=>'<circle cx="'+xx(i)+'" cy="'+yy(v)+'" r="'+(i%8==0?4.7:2.6)+'" fill="'+(i%8==0?clay:sea)+'"/>').join('');
 for(let i=0;i<=40;i+=8)s+=txt(xx(i),185,i,grey,14);
 return fig('112 个顶点上的稳定反先准备代价',201,s)
}
const secs=["研究问题与主要结论","阅读路径","三点反例","共同的比较条件","博弈形式","主动权的一般定义","合格策略的复形","双方检验的偏序","延拓费用的变化","选择与限制","不可预指的改善","阻断与恢复","严格几何主动权","同一份策略","检验精度","并交与数值表示","范围的极小表示","连续改善的上界","可实现的极限","有限应手","独立检验","反先与稳定性","准备时间","图上行动规则","单点保证","两点的精确代价","最后一轮","两轮以上","三阶联合目标","安全图","最短准备时间","五点路径","分量分解","112个位置","偏序复核","检验精度的对照","反先代价的分布","搜索与证书","局部证据","适用边界","前稿与结论","文献与复核"];
let tot=0,tags=[];
function page(raw,ix){
 let j=ix+1,queue=[];
 let s=raw.replace(/ <a id="sec-\d+"><\/a>/g,'').replace(/\$\$([\s\S]*?)\$\$|(?<!\\)\$((?:\\\$|[^$\n])+?)\$/g,(_,d,i)=>{
    let tex=(d??i).trim(),tag=tex.match(/\\tag\{([0-9]+)\}/)?.[1];
    if(tag){tags.push(+tag);tex=tex.replace(/\\tag\{\d+\}/,'');}
    let k=katex.renderToString(tex,{displayMode:d!==undefined,throwOnError:true,strict:'ignore',trust:false,output:'html'});
    queue.push(i===undefined?'<div class="eq"><div class="formula">'+k+'</div>'+(tag?'<span class="eqn">('+tag+')</span>':'')+'</div>':k);tot++;return 'TGXQ'+queue.length+'TTZ';
 });
 let h=marked.parse(s,{gfm:true}).replace(/<p>(TGXQ\d+TTZ)<\/p>/g,(_,t)=>t).replace(/TGXQ(\d+)TTZ/g,(_,v)=>queue[v-1])
 .replace(/<h3>(?=(定理|引理|命题|推论|定义|算法))/g,'<h3 class="law">')
 .replace(/<a href="https/g,'<a target="_blank" rel="noreferrer" href="https');
 if(j===1)h=plate+h;
 h=h.replace('<!--wedge-->',wedge).replace('<!--diamond-->',diamond).replace('<!--cones-->',cones).replace('<!--pairgame-->',pairgame).replace('<!--pathfive-->',pathfive).replace('<!--curve-->',curve);
 assert(!h.includes('TGXQ')&&!h.includes('$'));
 return '<section id="sec-'+j+'"><header><b>博弈决策的张量几何　/　第十七稿</b><span>'+secs[ix]+'</span></header><article>'+h+'</article><footer><a href="#sec-2">'+(j===1?'数学研究　·　阅读目录':title)+'</a><b>'+String(j).padStart(2,'0')+' <small> / 42</small></b></footer></section>';
}
const base=head+parts.map(page).join('\n')+'</body></html>';
assert.deepEqual(tags,Array.from({length:37},(_,i)=>i+1));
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
     a.style.fontSize=(15.3+v*3.0).toFixed(2)+'px';
     a.style.lineHeight=(1.67+v*.25).toFixed(3);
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
 assert(!issues.length);
 await p.pdf({path:'../../pdf/'+title+'.pdf',printBackground:true,preferCSSPageSize:true,tagged:true,outline:true});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
