const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {marked}=require(path.join(nm,'marked')), {chromium}=require(path.join(nm,'playwright'));
const kd=process.env.KATEX_HOME||'../../../.local/katex-0.16.22/package';
const katex=require(path.resolve(kd,'dist/katex.min.js'));
const read=p=>fs.readFileSync(p,'utf8').replace(/\r/g,'');
const title='博弈决策的终局保证与森林上的最小目标名单';
const src=read('../../markdown/'+title+'.md'),parts=src.trim().split(/\n\n(?=## )/);
assert.equal(parts.length,48);
const tmp='tmp/pdfs/';fs.mkdirSync(tmp,{recursive:true});fs.mkdirSync('../../pdf/',{recursive:true});
const css=read(kd+'/dist/katex.min.css').replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,(_,file)=>{
 const b64=fs.readFileSync(path.join(kd,'dist',file)).toString('base64');
 return 'src:url(data:font/woff2;base64,'+b64+') format("woff2")'
});
const head='<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=795"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; font-src data:; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'"><title>'+title+' · 第二十六稿</title><style>'+css+'\n'+read('typeset.css')+'</style><!-- '+read(kd+'/LICENSE')+' --><body>';
const plate='<svg class="plate" viewBox="0 0 660 127" xmlns="http://www.w3.org/2000/svg" aria-label="条件应手与分支">'+
'<text x="0" y="70" font-family="Georgia" font-size="82" fill="#13514d">26</text><line x1="125" y1="11" x2="125" y2="87" stroke="#86a7a0"/>'+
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
function drawGraph(title,h,pts,edges,extra='',special=[]){
 let b=bg(h);
 for(const [i,j,col] of edges)b+=link(pts[i][0],pts[i][1],pts[j][0],pts[j][1],col);
 pts.forEach(([x,y,s,c=sea,r=17],i)=>{
   if(special.includes(i))b+='<circle cx="'+x+'" cy="'+y+'" r="'+(r+6)+'" fill="none" stroke="#b3994f" stroke-width="2.2"/>';
   b+=dot(x,y,s,c,r);
 });return fig(title,h,b+extra)
}


const step=(title,a)=>()=>stream(title,a,76);
const round=step('一轮的次序',['乙检查内部边','点名或放行','完成一次转移']);
const normal=step('规范取得的轮数',['独立持有','收到一点','交出冲突邻点','重新独立']);
const twocaps=step('末轮的两个上限',['前一轮独立保证 + 1','与合格覆盖比较','取较小者']);
function drPath(title,ids,blurb,special=[],h=99){
 const pts=ids.map((id,i)=>[62+(536/(ids.length-1))*i,32,id,special.includes(i)?clay:sea]);
 return drawGraph(title,h,pts,ids.slice(1).map((_,i)=>[i,i+1]),txt(330,h-17,blurb,grey,15));
}
const six=()=>drawGraph('六点树，旧目标 u 居中',128,[[63,37,'x'],[194,37,'z'],[328,37,'u',clay],[460,37,'z′'],[592,37,'x′'],[328,98,'w']],[[0,1],[1,2],[2,3],[3,4],[2,5]],txt(482,102,'双臂在手后改问 uw',clay,15));
const expose=()=>drPath('一个旧点把两份覆盖支合在一起',['c','z','u','z′','c′'],'每次加入旧点至少合并两支，第二次加入将产生圈',[2]);
const extract=step('从一条策略历史截取两问',['先问 xz','得 z，交出 u','再问 x′z′','净增一分']);
const outside=()=>drPath('在 J 外找末轮边',['x','z','u','z′','x′'],'棕色两点已经在手，检查其余目标之间还有没有边',[1,3]);
const linear=step('计算首次到达时间',['扫描各点邻域','提取安全边与候选臂','比较两种次序']);
function core(){
 const pts=['c₁','L₁','u₁','R₁','c₂','L₂','u₂','R₂','c₃'].map((s,i)=>[40+i*72,85,s,i===2||i===6?clay:sea,18]);
 const es=Array.from({length:8},(_,i)=>[i,i+1]);
 [0,2,4,6,8].forEach((i,j)=>{es.push([i,pts.length]);pts.push([40+i*72,i%4===0?28:141,['t₁','w₁','t₂','w₂','t₃'][j]])});
 return drawGraph('十四点核心，未画私叶',169,pts,es,txt(328,144,'棕色为旧目标',clay,15));
}
const cutoffs=()=>fig('分数与时钟共同受限',115,bg(115)+tag(26,39,120,'初态两分')+line(146,57,235,31)+line(146,57,235,83)+tag(230,13,190,'四分 ≥ 28 或 29 轮')+tag(230,65,190,'五分 ≥ 38 轮',clay)+line(420,31,503,57)+line(420,83,503,57)+tag(500,39,131,'永不超五分'));
const credit=step('迟到的轮数抵偿已付费用',['同一持有集','比较已付费点','保留时间差']);
const fallback=()=>drPath('纯覆盖防守的一段',['t₂','c₂','L₂','u₂','R₂','c₃'],'手里已有 t₂、u₂，固定给出覆盖内端点时计入交出',[0,3]);
const checkrow=step('局部检查',['表中一行','逐条询问','选择一端','回表或固定回答']);
const twelve=step('一轮变动带来的损失',['独立四分推迟','第 28 轮还差一分','第 29 轮至多四分']);
function append(){
 return drawGraph('附链一组与下一个中心',132,[[64,41,'aᵢ'],[198,41,'Xᵢ'],[330,41,'bᵢ',clay],[462,41,'Yᵢ'],[592,41,'a′'],[64,102,'sᵢ'],[330,102,'qᵢ']],[[0,1],[1,2],[2,3],[3,4],[0,5],[2,6]],txt(518,106,'最后一组 a′ = c₂',clay,15))
}
const firstarm=step('沿附链推进两组',['收到 X，交出 b','收到 s，付五轮','问 Y 与下一中心']);
const boundary=()=>drPath('附链和核心的交界',['X','b','Y','c₂','R₁','u₁'],'跨界边两种回答都保留 c₁t₁ 可以使用',[2,3]);
const ledger=()=>fig('交出一侧的点，用掉该侧的时间',114,bg(114)+tag(21,38,122,'问边并清除')+line(143,56,207,31)+line(143,56,207,83)+tag(202,12,253,'取 Yₘ 清掉 c₂　→　核心交出')+tag(202,65,253,'取 c₂ 清掉 Yₘ　→　附链交出',clay)+line(455,31,524,56)+line(455,83,524,56)+tag(520,38,116,'合计轮数'));

const assign=step('中心用一条已有的臂完成登记',['已持有可用臂','给中心，清掉臂','连接永久分配']);
const double=()=>drPath('双占组的两个端点',['a','X','b','Y','a′'],'双臂在手，普通连接的两侧中心都空缺',[1,3]);
const pay=step('分配消耗的四轮',['交出连接旧点','取得后再交出臂','两次交出合计四轮']);
const onSwitch=step('失去备用叶后怎样切换',['根首次收到特殊臂','检查另一根的登记','保持原规则或封锁']);
const lastspecial=()=>drPath('末组的单根情形',['aₘ','Xₘ','bₘ','Yₘ','c₂'],'最左两点合计至多一分，末臂单独计分',[0,1,3]);
const tight=()=>drPath('删第二中心的目标叶后双占两组',['a₁','X₁','b₁','Y₁','a₂','X₂','b₂','Y₂','a₃'],'四条臂用六轮全部取得，两处双占共用同一个空缺中心',[1,3,5,7]);
function ten(){
 const pts=[[203,47,'0'],[112,47,'1'],[300,47,'2'],[203,110,'3',grey],[243,110,'4'],[47,47,'5',clay],[112,110,'6'],[403,47,'7'],[505,47,'8'],[606,47,'9',grey]];
 return drawGraph('十点树，灰色不计分',138,pts,[[0,1],[0,2],[0,3],[0,4],[1,5],[1,6],[2,7],[7,8],[8,9]],txt(465,114,'初持 3、5、9，只有 5 计分',grey,15));
}
function stars(){
 let pts=[],es=[];
 for(let i=0;i<4;i++){
   pts.push([108+150*i,131,'p',grey],[183+150*i,131,'y'+['₀','₁','₂','₃'][i]],[183+150*i,76,'c'+['₀','₁','₂','₃'][i]]);
   es.push([3*i,3*i+1],[3*i+1,3*i+2]);if(i)es.push([3*i-2,3*i]);
 }
 pts.push([633,184,'p',grey],[92,64,'a'],[40,33,'g',clay],[40,91,'b'],[333,24,'x₁'],[265,24,'q₁',grey],[483,24,'x₂'],[551,24,'q₂',grey]);
 es.push([10,12],[13,0],[13,14],[13,15],[16,5],[16,17],[18,8],[18,19]);
 return drawGraph('n 等于二，灰色是非计分旧点',213,pts,es,txt(300,189,'沿下方路径，相邻 y 共用一枚 p',grey,15))
}
const sharedcost=()=>drPath('相邻两个星的费用',['p','yᵢ','p','yⱼ','p'],'一次连续选两枚 y，只会清除三个不同的费用点',[0,2,4]);
function runs(){
 let b=bg(112);for(let i=0;i<15;i++){
    const x=42+i*41;
    if(i<14)b+=line(x,38,x+41,38,grey);
    const use=[1,3,5,9,11].includes(i);
    b+=dot(x,38,i%2?'y':'p',use?sea:i%2||i===14?'#adbdb9':clay,13);
 }
 return fig('五枚 y 分两段，各自清除四枚和三枚费用点',112,b+txt(330,89,'绿色五个下标分成两段，接触七枚费用点',sea,16))
}
const twoh=step('两个时限的必要点互补',['短时限保全部 x','长时限保全部 y','共同名单不再能缩']);
const search=step('从可行费用到无条件检验',['试探有限计划','选取整数费用','逐行验证防守']);
const figures={round,normal,twocaps,six,expose,extract,outside,linear,core,cutoffs,credit,fallback,checkrow,twelve,append,firstarm,boundary,ledger,assign,double,pay,switch:onSwitch,lastspecial,tight,ten,stars,sharedcost,runs,twoh,search};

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
 if(j===1)h=plate+h.replace(title,'博弈决策的终局保证<br>与森林上的最小目标名单');
 h=h.replace(/<!--([a-z]+)-->/g,(_,v)=>figures[v]());
 assert(!h.includes('TGXQ')&&!h.includes('$'));
 return '<section id="sec-'+j+'"><header><b>博弈决策的张量几何　/　第二十六稿</b><span>'+secs[ix]+'</span></header><article>'+h+'</article><footer><a href="#sec-2">'+(j===1?'数学研究　·　阅读目录':title)+'</a><b>'+String(j).padStart(2,'0')+' <small> / 48</small></b></footer></section>';
}
const base=head+parts.map(page).join('\n')+'</body></html>';
assert.deepEqual(tags,Array.from({length:59},(_,i)=>i+1));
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
