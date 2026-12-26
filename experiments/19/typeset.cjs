const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {marked}=require(path.join(nm,'marked')), {chromium}=require(path.join(nm,'playwright'));
const kd=process.env.KATEX_HOME||'../../../.local/katex-0.16.22/package';
const katex=require(path.resolve(kd,'dist/katex.min.js'));
const read=p=>fs.readFileSync(p,'utf8').replace(/\r/g,'');
const title='博弈决策的联合检验阶数与一般图的超线性下界';
const src=read('../../markdown/'+title+'.md'),parts=src.trim().split(/\n\n(?=## )/);
assert.equal(parts.length,42);
const tmp='tmp/pdfs/';fs.mkdirSync(tmp,{recursive:true});fs.mkdirSync('../../pdf/',{recursive:true});
const css=read(kd+'/dist/katex.min.css').replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,(_,file)=>{
 const b64=fs.readFileSync(path.join(kd,'dist',file)).toString('base64');
 return 'src:url(data:font/woff2;base64,'+b64+') format("woff2")'
});
const head='<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=795"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; font-src data:; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'"><title>'+title+' · 第十九稿</title><style>'+css+'\n'+read('typeset.css')+'</style><!-- '+read(kd+'/LICENSE')+' --><body>';
const plate='<svg class="plate" viewBox="0 0 660 127" xmlns="http://www.w3.org/2000/svg" aria-label="合格承诺、应手与延拓">'+
'<text x="0" y="70" font-family="Georgia" font-size="82" fill="#13514d">19</text><line x1="125" y1="11" x2="125" y2="87" stroke="#86a7a0"/>'+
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
function turn(){
 return fig('乙先行动的三层选择',142,bg(142)+line(126,70,199,36)+line(126,70,199,106)+line(298,36,427,36)+line(298,106,348,106)+tag(20,52,106,'乙先行动')+tag(194,18,110,'点名',clay)+tag(194,88,110,'放行')+tag(392,18,225,'甲交出所点的一端',clay)+tag(342,88,293,'甲等待、交出，或点名让乙交出'))
}
function forest(){
 let s=bg(180);
 for(let i=0;i<3;i++){
   let a=110+220*i;
   for(let j of [-1,1]){
     s+=link(a,27,a+j*46,76,grey);
     for(let k of [-1,1])s+=line(a+j*46,76,a+j*46+k*22,126)+dot(a+j*46+k*22,126,'',i===1?clay:sea,8);
     s+=dot(a+j*46,76,'',i===1?clay:sea,10)
   }
   s+=dot(a,27,'ABC'[i],i===1?clay:sea,16)+txt(a,162,'第 '+(i+1)+' 棵　·　七点',grey,14);
 }
 return fig('三个根下各有两层后代，森林树枝与可点名的边要区分',180,s)
}
function levels(){
 let s=bg(113);
 for(let i=0;i<5;i++){
  let x=69+i*130;
  if(i<4)s+=line(x+27,42,x+105,42)+txt(x+66,30,'×2 +2',grey,13);
  s+=dot(x,42,2**(i+1)-2,i===3?clay:sea,23)+txt(x,92,i+' 次安全取得',grey,14);
 }
 return fig('递推取最少目标数得到零、二、六、十四、三十',113,s)
}
function detour(){
 let s=bg(152);
 for(let i of [42,110])for(let j of [27,76,125])s+=line(84,i,227,j);
 s+=link(227,76,227,125,clay);
 for(let [x,y,t] of [[84,42,'u'],[84,110,'v'],[227,27,'w'],[227,76,'y'],[227,125,'z']])s+=dot(x,y,t,x===84?sea:clay);
 return fig('左边两点，右边的三个点只有一条内部边',152,s+line(298,18,298,134)+tag(327,23,297,'四轮　·　至多拿到两点')+tag(327,90,297,'五轮　·　允许换点后能拿三点',clay))
}
function clear(){
 return fig('先选独立集，所有删除顺序同步',132,bg(132)+[27,66,105].map((y,i)=>line(96,65,238,y)+line(380,y,539,65)+txt(309,y+5,['乙点名第一条边','乙点名其他边','乙选择放行'][i],grey,15)).join('')+tag(12,47,110,'选定 I')+tag(503,47,139,'d 轮后到达 I',clay))
}
function twins(){
 let a=bg(153);
 for(let [x,y] of [[28,58],[28,106],[76,58],[76,106],[124,58],[124,106]])a+=line(97,x,310,y);
 a+=link(97,28,310,58,sea)+link(97,76,310,106,sea);
 for(let [y,t] of [[28,'1'],[76,'2'],[124,'3']])a+=dot(97,y,t,t==='3'?clay:sea,15);
 return fig('一个邻点的两个副本，各自匹配不同的左点',153,a+dot(310,58,'z₁',sea)+dot(310,106,'z₂',sea)+txt(356,85,'副本',grey,14)+line(402,15,402,137)+tag(425,24,212,'1 与 2　分别匹配')+tag(425,91,212,'从未匹配的 3 出发',clay))
}
function guards(){
 let a=bg(167);
 for(let [x,t] of [[80,'x'],[239,'y']]){
  for(let y of [x-28,x+28])a+=line(x,79,y,27)+dot(y,27,'',sea,9);
  a+=line(x,79,159,139);
 }
 a+=link(80,79,239,79,clay)+dot(80,79,'x',clay)+dot(239,79,'y',clay)+dot(159,139,'',sea,11);
 return fig('两个中心各配私有叶子，再共同连接一个公用点',167,a+line(320,15,320,154)+txt(476,33,'私有叶子　·　每个中心两个',sea)+txt(476,85,'中心边　·　初始归乙',clay)+txt(476,144,'公用点　·　初始归甲',sea))
}
function project(){
 return fig('三类情形对辅助策略的不同作用',88,bg(88)+tag(14,11,195,'下一独立集没有增加')+tag(232,11,195,'已有拟点名的端点')+tag(451,11,195,'两端都在手外',clay)+txt(112,72,'沿确定分支前进',grey,14)+txt(330,72,'模拟收到已持有的一端',grey,14)+txt(548,72,'实际点名，保留两答',clay,14))
}
function prefix(){
 let a=bg(140);
 for(let i=0;i<4;i++)a+=link(49+i*96,38,145+i*96,38);
 a+=link(145,38,225,107,clay);
 for(let i=0;i<5;i++)a+=dot(49+i*96,38,['z₁','z₂','z₃','z₄','z₅'][i],i<2?sea:grey,18);
 return fig('加入 y 后，第三点及其以后的链点都被删去',140,a+dot(225,107,'y',clay)+txt(101,94,'共有前缀',sea,14)+txt(356,94,'不能同时保留',grey,14)+tag(492,50,148,'t(y) = 2',clay))
}
function threshold(){
 return fig('完整判断与所有低于分界的判断相反',101,bg(101)+box(25,18,305,32,sea)+box(330,18,304,32,clay)+txt(177,40,'甲有严格主动权', 'white')+txt(482,40,'双方均无', 'white')+txt(26,78,'1',sea,15,'start')+txt(330,80,'首次损失　2ᵏ⁺¹ − 2',clay,16)+txt(635,78,'全部位置',grey,15,'end'))
}
function loss(){
 let a=bg(152);
 for(let [i,v] of [3,24,84,168,210,168,84,22,1,0].entries()){
  let x=53+61*i,y=115-v*.393;
  a+=box(x-15,y,30,115-y,i?sea:clay,2)+txt(x,y-6,v,i?sea:clay,14)+txt(x,137,i+14,grey,14);
 }
 return fig('横轴为目标组大小，柱顶数字为损失项数',152,a+line(18,115,640,115)+txt(30,24,'损失项数',grey,13,'start')+txt(626,24,'按目标大小分组',grey,13,'end'))
}
const figures={turn,forest,levels,detour,clear,twins,guards,project,prefix,threshold,loss};
const secs=["研究问题与结论","阅读路径","点名规则","保证张量","严格方向","森林中的分支","最少目标数","短时域","四轮十四阶","换点的作用","一般上界","清除计划","高值端的缩减","低值端的损失","两份匹配","独立投影","投影与延拓","低值端的缩减","统一上界","附属位置","到达代价","原规则的等价式","独立时刻","应对树压缩","时间结算","独立边","取得时机","一步增量","不可回退的包含关系","链上的截断","斐波那契界","截止时刻","三树构造","严格方向的转折","超线性下界","界的尺度","短时域推论","四轮完整逆推","上界核验","辅助过程核验","结论与边界","前稿与复算"];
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
 if(j===1)h=plate+h.replace('检验阶数与一般图','检验阶数<br>与一般图');
 h=h.replace(/<!--([a-z]+)-->/g,(_,v)=>figures[v]());
 assert(!h.includes('TGXQ')&&!h.includes('$'));
 return '<section id="sec-'+j+'"><header><b>博弈决策的张量几何　/　第十九稿</b><span>'+secs[ix]+'</span></header><article>'+h+'</article><footer><a href="#sec-2">'+(j===1?'数学研究　·　阅读目录':title)+'</a><b>'+String(j).padStart(2,'0')+' <small> / 42</small></b></footer></section>';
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
 assert(!issues.length);
 await p.pdf({path:'../../pdf/'+title+'.pdf',printBackground:true,preferCSSPageSize:true,tagged:true,outline:true});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
