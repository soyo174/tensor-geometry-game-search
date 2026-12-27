const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {marked}=require(path.join(nm,'marked')), {chromium}=require(path.join(nm,'playwright'));
const kd=process.env.KATEX_HOME||'../../../.local/katex-0.16.22/package';
const katex=require(path.resolve(kd,'dist/katex.min.js'));
const read=p=>fs.readFileSync(p,'utf8').replace(/\r/g,'');
const title='博弈决策的森林反例与联合检验的树宽阈值';
const src=read('../../markdown/'+title+'.md'),parts=src.trim().split(/\n\n(?=## )/);
assert.equal(parts.length,48);
const tmp='tmp/pdfs/';fs.mkdirSync(tmp,{recursive:true});fs.mkdirSync('../../pdf/',{recursive:true});
const css=read(kd+'/dist/katex.min.css').replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,(_,file)=>{
 const b64=fs.readFileSync(path.join(kd,'dist',file)).toString('base64');
 return 'src:url(data:font/woff2;base64,'+b64+') format("woff2")'
});
const head='<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=795"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; font-src data:; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'"><title>'+title+' · 第二十一稿</title><style>'+css+'\n'+read('typeset.css')+'</style><!-- '+read(kd+'/LICENSE')+' --><body>';
const plate='<svg class="plate" viewBox="0 0 660 127" xmlns="http://www.w3.org/2000/svg" aria-label="条件应手与分支">'+
'<text x="0" y="70" font-family="Georgia" font-size="82" fill="#13514d">21</text><line x1="125" y1="11" x2="125" y2="87" stroke="#86a7a0"/>'+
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
function jump(){return stream('独立取得和冲突清除',['原持有集 A','收到端点 z','交出冲突邻点','接续原策略'])}
function short(){
 let b=bg(147);
 for(let i=0;i<4;i++){const x=66+150*i;
 b+=link(x,42,x,106)+dot(x,106,'叶',clay)+dot(x,42,'uvpq'[i],sea);
 if(i%2===0)b+=link(x+16,42,x+134,42)}
 return fig('两条边与四个私有叶',147,b+txt(590,47,'新目标',sea)+txt(590,111,'旧点',clay))
}
function two(){
 return fig('两种回答各自有一条后续边',133,bg(133)+line(170,67,285,35)+line(170,67,285,98)+line(385,35,472,35)+line(385,98,472,98)+tag(22,49,154,'同一条首边')+tag(267,17,118,'得左端',clay)+tag(267,80,118,'得右端',clay)+tag(469,17,166,'第一条后续边')+tag(469,80,166,'第二条后续边'))
}
function five(){return chain('五点路径与中央点',['1','2','x','4','5'],'外点若接到第 1、3、5 个位置，即可在六点内补足匹配',2)}
function eight(){return chain('七条边串起八个点',['q₁','p₁','a₁','z₁','z₂','a₂','p₂','q₂'],'首边在中央，两侧各有一个旧目标和一条可用的第二边')}
function units(){
 let b=bg(165)+link(75,48,188,48)+link(188,48,300,48)+link(300,48,412,48)+link(412,48,525,48);
 for(let x of [75,188,412,525])b+=link(x,48,x,121)+dot(x,48,'新',sea)+dot(x,121,'旧',clay);
 return fig('两对中心与共享旧点',165,b+dot(300,48,'旧',clay)+txt(300,91,'共享旧点',clay)+txt(602,54,'中心',sea)+txt(602,126,'私有叶',clay))
}
function contract(){return fig('两个整对缩成两个结点',126,bg(126)+link(45,61,278,61)+[45,102,161,219,278].map((x,i)=>dot(x,61,['L','R','g','L','R'][i],i===2?clay:sea)).join('')+txt(335,70,'→',grey,26)+link(453,61,590,61,clay)+tag(398,43,100,'第一对')+tag(543,43,100,'第二对')+txt(520,32,'旧目标 g',clay))}
function mainpath(){return chain('三对相邻中心与两个共享旧点',['L₁','R₁','g₁','L₂','R₂','g₂','L₃','R₃'],'每个左端另挂 C + P − 2 片私有叶，每个右端挂 C − 2 片')}
function interval(){return fig('两个区间由非目标旧点隔开',137,bg(137)+box(18,20,305,67,pale,8)+box(375,20,263,67,pale,8)+link(67,54,590,54)+[67,173,281,349,419,503,590].map((x,i)=>dot(x,54,['对','g','对','·','对','g','对'][i],i===3?grey:i%2?clay:sea)).join('')+txt(330,115,'灰点不在目标内。它的交出仍按原图计时。',grey))}
function gap(){return fig('两个相向中心共享同一枚旧目标',142,bg(142)+link(53,68,607,68)+[53,141,235,330,425,519,607].map((x,i)=>dot(x,68,['g','L','R','g','L','R','g'][i],i%3===0?clay:i===2||i===4?sea:grey)).join('')+txt(275,37,'→',sea,23)+txt(383,37,'←',sea,23)+txt(330,120,'两端都指向中间的空隙。两次取得只扣除一个旧目标。',sea))}
function halve(){return fig('保留连续候选',128,bg(128)+[0,1,2,3,4,5,6,7].map(i=>tag(34+i*75,18,63,''+i,i>=4?clay:sea)).join('')+line(329,7,329,65,grey)+txt(180,93,'给左端，保留 0 至 3',sea)+txt(482,93,'给右端，保留 4 至 7',clay))}
function last(){return chain('相向取得使剩余三点无边',['外','内','g','内','外'],'两个内端已在手中，未持有的三个位置互不相邻')}
function deep(){
 let b=bg(178);
 b+=line(329,29,168,82)+line(329,29,490,82);
 b+=line(490,82,415,141)+line(490,82,564,141)+tag(222,11,214,'65 个空隙')+tag(62,64,212,'左侧 32 个')+tag(386,64,210,'右侧 33 个',clay)+tag(344,123,139,'16 个')+tag(495,123,140,'17 个',clay);
 return fig('把多出的一个空隙留在右侧',178,b)
}
function choice(){return fig('两条路径交叉检验',123,bg(123)+line(211,32,446,91)+line(211,91,446,32)+tag(46,14,166,'先动第一条')+tag(46,73,166,'先动第二条')+tag(445,14,165,'验第一条',clay)+tag(445,73,165,'验第二条',clay))}
function tune(){return fig('调节用的两个独立分量',115,bg(115)+tag(26,15,197,'第一条路径')+tag(26,64,197,'第二条路径')+tag(244,15,165,'调节对一',clay)+tag(244,64,165,'调节对二',clay)+link(486,57,598,57)+dot(486,57,'a',sea)+dot(598,57,'b',sea))}
function padding(){
 let b=bg(151);
 for(const [cen,n] of [[148,2],[493,3]]){
  const xs=Array.from({length:n},(_,i)=>cen+(i-(n-1)/2)*72);
  for(let x of xs)for(let y of xs)b+=line(x,29,y,101);
  for(let x of xs)b+=dot(x,29,'甲',sea,14)+dot(x,101,'乙',clay,14);
  b+=txt(cen,140,n===2?'树宽二':'树宽三',grey,14)
 }
 return fig('两个不改变差值的完全二分图',151,b)
}
function hist(){
 let b=bg(160);
 [6,15,20,15,6,2,1].forEach((v,i)=>{let x=48+i*83,c=i===6?clay:sea;b+=box(x,116-v*4.2,54,v*4.2,c,2)+txt(x+27,107-v*4.2,v,c,14)+txt(x+27,140,73+2*i,grey,14)});
 return fig('空隙策略的独立完成时间分布',160,b)
}
const figures={jump,short,two,five,eight,units,contract,mainpath,interval,gap,halve,last,deep,choice,tune,padding,hist};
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
 let h=marked.parse(s,{gfm:true}).replace(/<p>(TGXQ\d+TTZ)<\/p>/g,(_,t)=>t).replace(/TGXQ(\d+)TTZ/g,(_,v)=>queue[v-1])
 .replace(/<h3>(?=(定理|引理|命题|推论|定义|算法))/g,'<h3 class="law">')
 .replace(/<a href="https/g,'<a target="_blank" rel="noreferrer" href="https');
 if(j===1)h=plate+h.replace('森林反例与联合','森林反例<br>与联合');
 h=h.replace(/<!--([a-z]+)-->/g,(_,v)=>figures[v]());
 assert(!h.includes('TGXQ')&&!h.includes('$'));
 return '<section id="sec-'+j+'"><header><b>博弈决策的张量几何　/　第二十一稿</b><span>'+secs[ix]+'</span></header><article>'+h+'</article><footer><a href="#sec-2">'+(j===1?'数学研究　·　阅读目录':title)+'</a><b>'+String(j).padStart(2,'0')+' <small> / 48</small></b></footer></section>';
}
const base=head+parts.map(page).join('\n')+'</body></html>';
assert.deepEqual(tags,Array.from({length:39},(_,i)=>i+1));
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
