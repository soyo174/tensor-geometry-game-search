const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {marked}=require(path.join(nm,'marked')), {chromium}=require(path.join(nm,'playwright'));
const kd=process.env.KATEX_HOME||'../../../.local/katex-0.16.22/package';
const katex=require(path.resolve(kd,'dist/katex.min.js'));
const read=p=>fs.readFileSync(p,'utf8').replace(/\r/g,'');
const title='博弈决策的森林检验与有界树宽的超线性下界';
const src=read('../../markdown/'+title+'.md'),parts=src.trim().split(/\n\n(?=## )/);
assert.equal(parts.length,39);
const tmp='tmp/pdfs/';fs.mkdirSync(tmp,{recursive:true});fs.mkdirSync('../../pdf/',{recursive:true});
const css=read(kd+'/dist/katex.min.css').replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,(_,file)=>{
 const b64=fs.readFileSync(path.join(kd,'dist',file)).toString('base64');
 return 'src:url(data:font/woff2;base64,'+b64+') format("woff2")'
});
const head='<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=795"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; font-src data:; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'"><title>'+title+' · 第二十稿</title><style>'+css+'\n'+read('typeset.css')+'</style><!-- '+read(kd+'/LICENSE')+' --><body>';
const plate='<svg class="plate" viewBox="0 0 660 127" xmlns="http://www.w3.org/2000/svg" aria-label="条件应手与分支">'+
'<text x="0" y="70" font-family="Georgia" font-size="82" fill="#13514d">20</text><line x1="125" y1="11" x2="125" y2="87" stroke="#86a7a0"/>'+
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
function leaf(){
 let s=bg(155);
 s+=box(130,40,282,66,copper,10)+link(64,73,186,73)+link(186,73,321,73)+link(321,73,376,28,sea)+link(321,73,376,126)+link(186,73,186,129)
 s+=dot(64,73,'',grey,9)+dot(186,73,'z',clay)+dot(321,73,'y',clay)+dot(376,28,'x',sea)+dot(376,126,'',grey,10)+dot(186,129,'',grey,9)
 return fig('最深叶与父亲，递归删去闭邻域',155,s+txt(255,27,'覆盖的一组',clay)+txt(526,58,'覆盖选 y 与 z',clay)+txt(526,89,'诱导匹配选 xy',sea)+txt(526,119,'删去 y 的闭邻域',grey,14))
}
function augment(){
 let s=bg(112);
 for(let y of [29,78]){
  s+=txt(30,y+5,y==29?'原匹配':'翻转后',grey,15,'start')
  for(let j=0;j<3;j++)s+=link(154+j*98,y,252+j*98,y,(j==1)==(y==29)?sea:'#c9d6d2');
  for(let j=0;j<4;j++)s+=dot(154+j*98,y,String(j+1),j==0||j==3?clay:sea,13)
 }
 return fig('四点路径上翻转增广路',112,s+txt(551,35,'一条中间边',sea)+txt(551,84,'两条外侧边',sea))
}
function freeze(){
 let s=bg(114);
 for(let j=0;j<4;j++)for(let z of [0,1])s+=line(74+j*64,29,134+72*z,85)
 for(let j=0;j<4;j++)s+=dot(74+j*64,29,j==3?'余':'持',j==3?clay:sea,15)
 for(let z of [0,1])s+=dot(134+72*z,85,'Z',grey,14)
 return fig('两个邻点时保留四个副本',114,s+txt(459,42,'d = 2　保留三个已取得点',sea)+txt(459,79,'最后一个副本供末轮点名',clay))
}
function spine(){
 let s=bg(183);
 for(let j of [-1,1]){
  const x=245+j*66,y=245+j*121
  s+=line(x,34,x,84)+line(x,84,y-37,144)+link(y-37,144,y+37,144,sea)
  s+=dot(x,84,'g',clay,13)+dot(y-37,144,'0',sea)+dot(y+37,144,'1',sea)
 }
 return fig('森林中父点只接下一对的零端',183,s+link(179,34,311,34,sea)+dot(179,34,'0',sea)+dot(311,34,'1',sea)+txt(525,52,'绿色为中心对',sea)+txt(525,88,'旧点 g 只接下层 0 端',clay)+txt(525,125,'省去私有叶子',grey,14))
}
function roots(){
 let s=bg(201)+txt(101,29,'普通对',grey)+txt(327,29,'树 U',sea)+txt(550,29,'树 V',sea)
 for(const j of [55,109,163])s+=link(65,j,137,j,grey)+dot(65,j,'',grey,10)+dot(137,j,'',grey,10);
 for(const [i,x] of [[0,327],[1,550]]){
  s+=line(x-32,59,x,111)+line(x-32,111,x-50,165)+line(x+32,111,x+50,165)
  for(let [a,b] of [[x,59],[x,111],[x-50,165],[x+50,165]]){
   let r=b==165?20:32;
   s+=link(a-r,b,a+r,b,sea)+dot(a-r,b,b==59?(i?'x′':'x'):'',b==59?clay:sea,b==59?15:10)+dot(a+r,b,b==59?(i?'y′':'y'):'',b==59?grey:sea,b==59?15:10)
  }
 }
 return fig('普通对和两棵同型树，细线仅表示生成关系',201,s+txt(101,190,'数量示意',grey,12))
}
function gate(){
 let s=bg(193)+link(358,48,358,142,sea);
 for(let j=0;j<4;j++){let y=32+42*j;s+=line(70,95,216,y)+line(216,y,358,48)+line(216,y,358,142)}
 for(let j=0;j<4;j++)s+=dot(216,32+42*j,'',clay,9)
 return fig('每个共享点同时连接父端及两个子端',193,s+dot(70,95,'z',sea)+dot(358,48,'u',sea)+dot(358,142,'v',sea)+txt(524,54,'父端 z　子对 uv',sea)+txt(524,94,'共享旧点共 W 个',clay)+txt(524,132,'图中仅画四个',grey,14))
}
function costpath(){
 let s=bg(164)
 for(let i=0;i<3;i++)s+=line(91+162*i,61,253+162*i,61)+dot(172+162*i,61,'1',clay,14);
 for(let i=0;i<4;i++)s+=dot(91+162*i,61,String(i+1),sea)
 return fig('一条正贡献路，四次取得支付三枚标记',164,s+txt(331,25,'沿已选端点前进',grey,14)+txt(330,111,'四个中心　−　三枚共享标记　＝　净增一分',sea,17)+txt(330,140,'另有私有标记或路外扣分时，净增益不再为正',clay,14))
}
function threshold(){
 return fig('分界前甲有主动权，到分界时双方均无',114,bg(114)+box(32,18,300,37,sea)+box(332,18,296,37,clay)+txt(182,43,'甲有严格主动权','white')+txt(480,43,'双方均无','white')+txt(35,87,'1',sea,15,'start')+txt(332,88,'分界　2ᵏ + 2k − 2',clay,16)+txt(625,87,'全部位置',grey,15,'end'))
}
function order(){
 return fig('事后选择无法保证事前选择成功',150,bg(150)+line(175,75,255,38)+line(175,75,255,112)+line(387,38,456,38)+line(387,112,456,112)+tag(22,57,153,'先选一棵树')+tag(241,20,152,'乙给普通端',clay)+tag(241,94,152,'乙给启动端')+tag(444,20,189,'另一根给启动端',clay)+tag(444,94,189,'可沿本树取得'))
}
const figures={turn,leaf,augment,freeze,spine,roots,gate,costpath,threshold,order};
const secs=["研究问题与结论","阅读路径与主要结果","比较同一个终点","从保证张量到严格主动权","乙先点名的一侧已经可以解决","首选边与一条独立边","森林上的安全取得","空持有集上的精确保证","从一个高值压到两倍时域","树宽能控制哪些量","相同邻域要留多少个点","达到阈值后怎样模拟","空起点和跨边数受控的线性界","森林上只缩小原目标会遇到什么","何以必须看见整棵树","把旧点也列入验收，证据会缩短","树宽三的构造","价格如何由原规则实现","树分解与取得一组中心的时间","截止前一轮只剩两种可能","给乙固定一个端点方向","旧目标的损失如何沿路径计算","每个分量至多提供一个净增益","先计算取得次数，再计算轮数","当每次取得都不可省","把定向证据变成可执行的策略","最后一轮何时真的有用","整棵树的目标数","所有首选都要检查","为什么先拿普通点也会损失","对每个充分大的时域取参数","回到短时域的全图结论","三轮的取得条件","三轮森林的六阶界","森林的有限复核","旧目标类型与原始规则的交叉检查","为什么要再次检查首选顺序","尺度与尚未解决的问题","文献、稿件与复算"];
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
 if(j===1)h=plate+h.replace('森林检验与有界','森林检验<br>与有界');
 h=h.replace(/<!--([a-z]+)-->/g,(_,v)=>figures[v]());
 assert(!h.includes('TGXQ')&&!h.includes('$'));
 return '<section id="sec-'+j+'"><header><b>博弈决策的张量几何　/　第二十稿</b><span>'+secs[ix]+'</span></header><article>'+h+'</article><footer><a href="#sec-2">'+(j===1?'数学研究　·　阅读目录':title)+'</a><b>'+String(j).padStart(2,'0')+' <small> / 39</small></b></footer></section>';
}
const base=head+parts.map(page).join('\n')+'</body></html>';
assert.deepEqual(tags,Array.from({length:30},(_,i)=>i+1));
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
