const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {marked}=require(path.join(nm,'marked')), {chromium}=require(path.join(nm,'playwright'));
const kd=process.env.KATEX_HOME||'../../../.local/katex-0.16.22/package';
const katex=require(path.resolve(kd,'dist/katex.min.js'));
const read=p=>fs.readFileSync(p,'utf8').replace(/\r/g,'');
const title='博弈决策的第五轮与联合检验的局部障碍';
const src=read('../../markdown/'+title+'.md'),parts=src.trim().split(/\n\n(?=## )/);
assert.equal(parts.length,46);
const tmp='tmp/pdfs/';fs.mkdirSync(tmp,{recursive:true});fs.mkdirSync('../../pdf/',{recursive:true});
const css=read(kd+'/dist/katex.min.css').replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,(_,file)=>{
 const b64=fs.readFileSync(path.join(kd,'dist',file)).toString('base64');
 return 'src:url(data:font/woff2;base64,'+b64+') format("woff2")'
});
const head='<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=795"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; font-src data:; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'"><title>'+title+' · 第二十五稿</title><style>'+css+'\n'+read('typeset.css')+'</style><!-- '+read(kd+'/LICENSE')+' --><body>';
const plate='<svg class="plate" viewBox="0 0 660 127" xmlns="http://www.w3.org/2000/svg" aria-label="条件应手与分支">'+
'<text x="0" y="70" font-family="Georgia" font-size="82" fill="#13514d">25</text><line x1="125" y1="11" x2="125" y2="87" stroke="#86a7a0"/>'+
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

function drawGraph(title,h,pts,edges,extra='',special=[]){
 let b=bg(h);
 for(const [i,j,col] of edges)b+=link(pts[i][0],pts[i][1],pts[j][0],pts[j][1],col);
 pts.forEach(([x,y,s,c=sea,r=17],i)=>{
   if(special.includes(i))b+='<circle cx="'+x+'" cy="'+y+'" r="'+(r+6)+'" fill="none" stroke="#b3994f" stroke-width="2.2"/>';
   b+=dot(x,y,s,c,r);
 });return fig(title,h,b+extra)
}

const last=()=>stream('前一独立状态之后的最后一步',['独立持有','仍有未覆盖边','末轮再得一分'],70);
function safe(){
 let b=bg(138);
 for(let [x,y,X,Y] of [[70,69,198,35],[70,69,198,103],[231,35,370,35],[231,103,370,103]])b+=line(x,y,X,Y);
 b+=dot(70,69,'问',sea,20)+dot(214,35,'i',clay)+dot(214,103,'j',clay)+tag(345,17,224,'只在与 i 相容的点上继续')+tag(345,85,224,'只在与 j 相容的点上继续');
 return fig('每条安全路径都保住自己已经拿到的点',138,b)
}
const twochanges=()=>stream('多出的两轮用来换手',['收到第一点','再收一点','交回第一点','独立两分']);
function parity(){
 const h=151;
 let b=bg(h);
 for(let i=0;i<2;i++){
  const p=82+322*i;
  const A=[[p,34],[p+107,34],[p+107,115],[p,115],[p+198,82]];
  for(const [x,y] of [[0,1],[1,2],[2,3],[3,0],[4,2],...(i?[[4,1],[4,3]]:[])])b+=link(...A[x],...A[y],x===4?clay:grey);
  A.forEach((a,j)=>{b+=dot(...a,'wuqvp'[j],j===4?clay:sea)});
 }
 return fig('游戏边，环外点分别接到一枚和三枚环点',h,b)
}
function six(){
 const h=145;
 let b=bg(h);
 const a=[[71,48],[71,100],[171,74],[278,74],[384,74]];
 for(let [i,j] of [[0,1],[0,2],[1,2],[2,3],[3,4]])b+=link(...a[i],...a[j]);
 a.forEach((t,i)=>b+=dot(...t,'uvpwq'[i],i===3?clay:sea));
 b+=line(457,14,457,131)+dot(554,72,'z',clay)+txt(557,33,'在闭邻域外',grey,15)+txt(557,115,'与 u、v 都不邻',grey,15);
 return fig('相容图的五个已知点与一枚外部点',h,b)
}
function shapes(){
 let b=bg(146);
 for(let i=0;i<3;i++){
  let c=109+i*219,n=i?5:4,a=[];
  for(let j=0;j<n;j++){
   let t=2*Math.PI*j/n-.5*Math.PI;a.push([c+47*Math.cos(t),59+41*Math.sin(t)]);
  }
  if(i===1)a=[[c-76,74],[c-38,36],[c,74],[c+38,36],[c+76,74]];
  for(let j=0;j<n-(i===1);j++)b+=link(...a[j],...a[(j+1)%n]);
  for(let p of a)b+=dot(...p,'',sea,9);
  b+=txt(c,131,['四环','五点路径','五环'][i],sea,16)
 }
 return fig('相容图，两次安全取得的四点和五点极小支持',146,b)
}
function bsix(){
 const a=[[145,37],[312,106],[206,105],[64,102],[260,36],[399,36]];
 let b=bg(143);
 for(let p of ['02','03','04','12','14','15','24','25','34'])b+=link(...a[p[0]],...a[p[1]],p==='03'||p==='15'?clay:grey);
 a.forEach((p,i)=>b+=dot(...p,i,[0,1,3,5].includes(i)?clay:sea,16));
 b+=txt(542,49,'相容图 B₆',sea,18)+txt(542,91,'03 与 15 分离',clay,16);
 return fig('六点相容图的两条分离边',143,b)
}
const cross=()=>drawGraph('首问的两支及跨侧邻域',118,[[115,32,'x'],[115,88,'y']],[],link(131,32,490,32)+link(131,88,490,88)+line(131,32,490,88,clay)+line(131,88,490,32,clay)+tag(456,14,158,'X　六点支')+tag(456,70,158,'Y　另一支'));
const cyclefive=()=>drawGraph('相容图，删去五环中的团后仍有路径',127,
 [[94,61,'x'],[199,61,'u'],[360,61,''],[455,61,''],[550,61,'']],[[0,1,clay],[2,3],[3,4]],txt(145,106,'一条分离边',clay)+txt(455,106,'所余的三点路径',sea));
const augment=()=>drawGraph('匹配边两端各补一枚外邻',101,[[65,50,'',clay],[170,50,'u'],[273,50,'v'],[376,50,'',clay]],[[0,1,clay],[1,2],[2,3,clay]],tag(426,32,210,'至少有两点进入覆盖'));
const lost=()=>stream('先避开实得点，再检查它的邻点',['删掉 x','仍可安全取 H−2 点','再禁邻点就不够'],86);

function questiontree(){
 let b=bg(164);
 for(let [x,y,s,t] of [[82,82,239,46],[82,82,239,118],[239,46,480,21],[239,46,480,61],[239,118,480,103],[239,118,480,143]])b+=line(x,y,s,t);
 b+=tag(24,64,115,'R 或 r')+tag(162,28,158,'收到 R，问 LM')+tag(162,100,158,'收到 r，问 lm');
 for(const [x,y,label] of [[441,21,'得 L 后问 A₀ A₁'],[441,61,'得 M 后问 C₀ C₁'],[441,103,'得 l 后问 a₀ a₁'],[441,143,'得 m 后问 c₀ c₁']])b+=tag(x,y-18,151,label,clay);
 return fig('按第一、第二个回答决定下一问',164,b)
}
function shared(){
 let b=bg(138);
 for(let i=0;i<2;i++){
 const x=57+328*i,u=i?'V':'U',a=i?'C':'A',d=i?'D':'B';
 for(let j=0;j<2;j++){
 let y=35+j*68;
 b+=line(x+35,y,x+141,69,clay)+line(x+40,y,x+241,y)+tag(x-35,y-18,82,'得 '+a+(j?'₁':'₀'))+dot(x+241,y,d+(j?'₀':'₁'),sea);
 }
 b+=dot(x+141,69,u,clay,18)
 }
 return fig('两份互斥末问各复用一枚端点',138,b);
}
function sevens(){
 let b=bg(141);
 for(let k=0;k<2;k++){
 const a=[[44,35],[140,35],[44,102],[140,102],[211,68],[284,35],[284,102]].map(([x,y])=>[x+k*328,y]);
 const names=['C₀','D₀','C₁','D₁','V','b₀','b₁'];
 for(let [x,y] of [[0,1],[2,3],[0,2],[1,3],[1,4],[3,4],[5,6]])b+=link(...a[x],...a[y]);
 a.forEach((p,i)=>b+=dot(...p,k?(i>4?names[i].toUpperCase():names[i].toLowerCase()):names[i],i>4?clay:sea,16));
 }
 return fig('游戏图，两份七点名单均为五点分支加一条分离边',141,b+line(325,14,325,126));
}
const delay=()=>stream('先交出全部公共旧点，再执行主图策略',['初有 d 个旧点','全部交出','主图剩 t − d 轮'],77);
function budget(){
 let b=bg(138);
 for(let j=0;j<2;j++)b+=line(167,68,280,35+68*j)+tag(230,17+68*j,184,j?'五轮得到三分':'三轮安全得三分',j?clay:sea);
 return fig('给三层支持多出一次取得和一次交出的时间',138,b+tag(20,51,148,'原三次安全支')+line(450,13,450,125)+txt(548,52,'保留至多十二点',sea,16)+txt(548,96,'只走其中一条路',grey));
}
const pivot=()=>drawGraph('先问 xy，收到 x 后改问 ay',144,[[81,71,'x'],[195,71,'y'],[311,71,'a']],[[0,1],[1,2,clay]],txt(193,122,'两问共用 y，图中为游戏边',grey)+line(388,10,388,131)+tag(421,23,207,'得到 a　直接问 bc')+tag(421,85,207,'得到 y　交回 x 转入 Y',clay));
const borrow=()=>drawGraph('相容图，两组点分别互不相邻，两组之间全部连接',160,[[104,40,'z',clay],[104,120,'w',clay],[298,40,'i'],[298,120,'j']],[[0,2],[0,3],[1,2],[1,3]],txt(487,49,'从 Y 借 z、w',clay,17)+txt(487,91,'在 X 选 i、j',sea,17)+txt(487,129,'四点替换整支 X',grey));
function masks(){
 let b=bg(191);
 for(let i=0;i<5;i++){
 const x=92+64*i,y=45+i*30;b+=txt(x,22,[0,4,16,20,63][i],sea)+txt(46,y+4,[0,4,16,20,63][i],sea);
 for(let j=0;j<5;j++)b+=box(x-25,32+j*30,50,25,i*j===16?pale:copper,4)+txt(x,50+j*30,i*j===16?'可':'×',i*j===16?sea:clay,15)
 }
 return fig('五乘五掩码表中只有 63 和 63 这一项可同时删掉本侧两点',191,b+txt(521,58,'两次借点',sea,17)+txt(521,98,'× 表示未能同时',clay)+txt(521,125,'省下本侧两点',clay));
}
const bridge=()=>drawGraph('相容图，删去 4 后借用 z，虚线表示可选边',132,[[143,64,'0'],[354,31,'1'],[246,64,'2'],[46,64,'3'],[354,101,'5'],[521,64,'z',clay]],[[0,2],[0,3],[1,2],[1,4],[2,4]],'<path d="M246 64 C255 143 482 143 521 64" stroke="'+clay+'" stroke-width="2" stroke-dasharray="7 5" fill="none"/>');

function frontier(){
 let b=bg(151);
 for(let i=0;i<4;i++){
 let y=i*35+23,v=i<2?42:110;
 b+=line(40,76,165,v)+line(165,v,299,y)+line(299,y,350,y)+dot(165,v,'',sea,8)+dot(299,y,'',grey,6)+box(343,y-13,142,26,i===1?copper:pale,4)+txt(414,y+5,'三层　≤ 12 点',i===1?clay:sea);
 }
 return fig('不同末端分支分别缩小，实际只走一支',151,b+dot(40,76,'',sea,10)+txt(570,62,'一条路径',sea,16)+txt(570,96,'至多换一次',clay,16));
}
function ring(labels,extra,note){
 let b=bg(161);
 let a=labels.map((_,i)=>[156+115*Math.sin(2*Math.PI*i/7),81-57*Math.cos(2*Math.PI*i/7)]);
 for(let i=0;i<7;i++)b+=link(...a[i],...a[(i+1)%7]);
 a.forEach((p,i)=>b+=dot(...p,labels[i],i===0||i===3?clay:sea,15));
 b+=line(326,15,326,145)+txt(488,63,extra,sea,17)+txt(488,105,note,grey,15);
 return fig('七环上的游戏边',161,b)
}
const sevencycle=()=>ring('0123456'.split(''),'若已收到 0 和 3','问 1、2，两个回答都只交回一点');
const inside=()=>ring(['M','A₀','m','U','r','R','u'],'从主图取出的诱导七环','第五轮保三分　　第六轮保四分');
const pendant=()=>drawGraph('四环外只接到一点的悬挂叶',139,[[144,35,'0'],[265,35,'1'],[265,104,'2'],[144,104,'3'],[46,35,'4',clay]],[[0,1],[1,2],[2,3],[3,0],[0,4,clay]],txt(475,54,'叶子只接到环上一点',sea,17)+txt(475,97,'0 与 2 可以覆盖所有边',grey,16));
const figures={turn,last,safe,twochanges,parity,six,shapes,bsix,cross,cyclefive,augment,lost,questiontree,shared,sevens,delay,budget,pivot,borrow,masks,bridge,frontier,sevencycle,inside,pendant};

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
 if(j===1)h=plate+h.replace(title,'博弈决策的第五轮<br>与联合检验的局部障碍');
 h=h.replace(/<!--([a-z]+)-->/g,(_,v)=>figures[v]());
 assert(!h.includes('TGXQ')&&!h.includes('$'));
 return '<section id="sec-'+j+'"><header><b>博弈决策的张量几何　/　第二十五稿</b><span>'+secs[ix]+'</span></header><article>'+h+'</article><footer><a href="#sec-2">'+(j===1?'数学研究　·　阅读目录':title)+'</a><b>'+String(j).padStart(2,'0')+' <small> / 46</small></b></footer></section>';
}
const base=head+parts.map(page).join('\n')+'</body></html>';
assert.deepEqual(tags,Array.from({length:61},(_,i)=>i+1));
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
