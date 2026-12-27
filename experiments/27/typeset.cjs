const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {marked}=require(path.join(nm,'marked')), {chromium}=require(path.join(nm,'playwright'));
const kd=process.env.KATEX_HOME||'../../../.local/katex-0.16.22/package';
const katex=require(path.resolve(kd,'dist/katex.min.js'));
const read=p=>fs.readFileSync(p,'utf8').replace(/\r/g,'');
const title='博弈决策的路径与环及最大度二的精确检验阶数';
const src=read('../../markdown/'+title+'.md'),parts=src.trim().split(/\n\n(?=## )/);
assert.equal(parts.length,50);
const tmp='tmp/pdfs/';fs.mkdirSync(tmp,{recursive:true});fs.mkdirSync('../../pdf/',{recursive:true});
const css=read(kd+'/dist/katex.min.css').replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,(_,file)=>{
 const b64=fs.readFileSync(path.join(kd,'dist',file)).toString('base64');
 return 'src:url(data:font/woff2;base64,'+b64+') format("woff2")'
});
const head='<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=795"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; font-src data:; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'"><title>'+title+' · 第二十七稿</title><style>'+css+'\n'+read('typeset.css')+'</style><!-- '+read(kd+'/LICENSE')+' --><body>';
const plate='<svg class="plate" viewBox="0 0 660 127" xmlns="http://www.w3.org/2000/svg" aria-label="条件应手与分支">'+
'<text x="0" y="70" font-family="Georgia" font-size="82" fill="#13514d">27</text><line x1="125" y1="11" x2="125" y2="87" stroke="#86a7a0"/>'+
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
 let seq=items.split(' '),s=bg(h),step=Math.min(89,569/(seq.length-1)),x=i=>330+(i-(seq.length-1)/2)*step;
 for(let i=0;i<seq.length-1;i++)s+=link(x(i),38,x(i+1),38,'#91aba6');
 for(const i of pairs)s+=box(x(i)-21,14,step+42,48,'#dbebe6',10)+link(x(i),38,x(i+1),38,sea);
 for(let i=0;i<seq.length;i++)s+=dot(x(i),38,seq[i],selected.includes(i)?clay:sea,16);
 return fig(label,h,s+txt(330,h-20,caption,grey,16));
}
function wheel(label,n,highlight,t1,t2,edge=false,h=188) {
 let s=bg(h),point=i=>[139+.365*h*Math.sin(2*Math.PI*i/n),h/2-.365*h*Math.cos(2*Math.PI*i/n)];
 for(let i=0;i<n;i++)s+=link(...point(i),...point(i+1),'#91aba6');
 for(let i=0;i<n;i++)s+=dot(...point(i),String(i),highlight.includes(i)?clay:sea,13.8);
 if(edge)s+=link(382,131,500,131)+dot(382,131,'a',clay,17)+dot(500,131,'b',clay,17);
 return fig(label,h,s+txt(438,edge?51:73,t1,sea,18,'middle',650)+txt(438,edge?82:108,t2,grey,16));
}
function incidence(){
 let h=133,s=bg(h),X=i=>70+86*i,Y=i=>i%2?81:37;
 for(let i=0;i<6;i++)s+=link(X(i),Y(i),X(i+1),Y(i+1),'#8bada6');
 for(let i=0;i<=6;i++)s+=dot(X(i),Y(i),['I','甲','II','乙','I','丙','I'][i],i%2?clay:sea,17);
 return fig('付费段与旧点的关联',h,s+txt(330,119,'四条路径只接触三枚旧点，匹配数为三',grey,15));
}
function bar(label,sets,comment,h=135){
 let s=bg(h);
 sets.forEach(([t,n,p],i)=>{
 let y=12+38*i;
 s+=txt(27,y+18,t,grey,15,'start');
 for(let j=0;j<n;j++)s+=box(166+24*j,y,20,23,j<p?sea:clay,2);
 s+=txt(166+24*n+12,y+17,n+' 轮',grey,15,'start');
 });
 return fig(label,h,s+txt(330,h-18,comment,grey,15));
}
function surplus(){
 let s=bg(135);
 for(let i=0;i<=4;i+=2){
 const x=110+110*i;
 s+=tag(x-58,16,116,'启用段 '+(i/2+1));
 }
 s+=link(120,52,204,79,sea)+link(330,52,220,79,'#a4bab4')+link(330,52,440,79,sea)+link(540,52,456,79,'#a4bab4');
 return fig('三段只接两枚旧点',135,s+dot(213,78,'甲',clay,16)+dot(447,78,'乙',clay,16)+txt(330,122,'多取三分，取得三次，交出两次，合计五轮',grey,16))
}
function exception(){
 let s=bg(123);
 for(let i=0;i<9;i++){let x=54+i*69;s+=box(x-28,21,56,44,i===4?copper:pale,5);
 s+=txt(x,48,i===4?'中心':i===0||i===8?'旧点':'一对',i===4?clay:sea,15);
 if(i<8)s+=line(x+28,43,x+41,43);}
 return fig('第十八轮的两侧',123,s+txt(330,99,'每侧至多三对，另有至多三枚计分旧点',grey,16))
}
const figures={
 turn:()=>stream('请求到终局',['点名请求','收到端点','同一终点比较']),
 path:()=>route('八点路径的诱导匹配','1 2 3 4 5 6 7 8',[],'选三对，中间各留一个点', [0,3,6]),
 ring:()=>wheel('H 等于五时的环和分离边',11,[],'第 5 轮，十一点成环','问 a、b 会少一轮拿环分',true),
 lower:()=>stream('全阶排除两类首问',['先问分离边','整环是损失证据','环边须另证']),
 fork:()=>stream('两种名单选择',['原有损失','缩小保分名单','或改选用尽时间的名单']),
 freeze:()=>route('孤立新点与旧点','y p z w', [1],'保持 p，跳过给 z 的步骤，末轮需要时改问 z、w'),
 old:()=>route('非计分 x 与孤立旧目标','p x y', [0],'若点名 p、x，交回不计分的 x 即可'),
 minimal:()=>route('一枚旧目标必须有两侧新邻','a b u c d',[2],'u 在手且计分，两侧的 b、c 各须有新邻点'),
 paid:()=>route('第二类付费段','旧 1 2 3 4 5 6 旧',[0,7],'六个新点，两端接旧，内部自由分数为一'),
 bonus:()=>wheel('七环的换手',7,[0,2],'以第一次取得的位置为零','收下第 2 点即可留下一个点对',false,153),
 blocking:()=>route('两对相邻点','1 2 3 4 5 6 7',[1,2,4,5],'棕色为改后的覆盖，只有 4 能同时碰到两对'),
 seven:()=>route('七点路径的两侧投影','旧 1 2 3 4 5 6 7 旧',[4],'只留外侧两对与中间旧目标',[1,6]),
 excess:()=>stream('自由分数之外',['先取 F 份','还要 j 份','核算剩余 d − 1 轮']),
 incidence,
 rho:()=>stream('超出三倍自由分数的来源',['I 型多二点','II 型多三点','标记另计一点']),
 double:()=>route('共享一枚旧点','L₁ R₁ g L₂ R₂',[2],'同一个 g，最多交出一次',[0,3]),
 delete:()=>route('删第六点后两边保留原关联','旧 1 2 3 4 5 6 7 8 旧',[0,6,9],'第 6 点退出名单，两截长度为五和二'),
 split:()=>stream('左多分量抽掉一段',['原两端都为段','去掉中间一段','每侧仍能匹配全部旧点']),
 payment:()=>route('从指定端问起','旧 1 2 3 4 5 6 7 8',[0,1],'若先得 1，再问第 3、4 点和第 6、7 点',[3,6]),
 force:()=>route('迫使一笔费用','旧 1 2 3 4 5 6 7 8',[2,5,8],'保护棕色点，要拿满三分必须取得首点'),
 reserve:()=>route('最后留下一对','旧 1 2 3 4 5 6 7 8',[7,8],'先用两组绿色点对，棕色边留到末轮',[2,5]),
 surplus,
 adjust:()=>bar('时间的微调',[['保留原有费用',8,8],['加三轮减两轮',9,6]],'用加分环替掉一次付费，总时间增加一轮',113),
 cases:()=>stream('三行边界',['差三轮','差四轮','差六轮']),
 three:()=>route('三条付费段','I 旧 II 旧 I',[1,3],'两端自由，内部两枚旧点都计分'),
 twopay:()=>stream('双段替换',['两份额外取得','共用一枚旧点','至多三轮']),
 evenodd:()=>bar('偶数轮时如何计费',[['独立取得',8,8],['再留一问',9,8]],'一份普通点对占两轮，最后一次请求只占一轮',112),
 ample:()=>stream('多出的奇数费用',['安排局部三轮或五轮','再加若干两轮','留出最后一问']),
 typea:()=>route('两对的局部选择','L₁ R₁ g₁ L₂ R₂',[2],'先问右边的一对，左侧外端自由',[0,3]),
 typeb:()=>route('四个点对的局部选择','L₁ R₁ g₁ L₂ R₂ g₂ L₃ R₃ g₃ L₄ R₄',[2,5,8],'先问第二对，三枚内部旧点都计分',[0,3,6,9],100),
 typec:()=>wheel('九环的三枚旧点',9,[2,5,8],'棕色为旧点，只给 2 计分','先问 6、7，解除一侧旧邻',false,151),
 gaps:()=>stream('五个空隙的二分',['五个候选','至少三个','至少两个','确定一个']),
 outside:()=>stream('外部分量',['单条新段','两对或三对的路径','两对成六环']),
 payfour:()=>route('向同一侧的回答','旧 L₁ R₁ g₁ L₂ R₂ g₂ L₃ R₃ 旧',[2,5,8],'每对给右端，净增一分至少取得两对',[1,4,7]),
 exception,
 saving:()=>bar('省去最贵的区间',[['原计划',17,1],['保留三份外部',17,5]],'绿色为内部用时，多取一分就能统一删去外部的第四份',120),
 raw:()=>stream('两种求值',['枚举原动作','改变终点结算','检查极小名单']),
 verify:()=>stream('三级复算',['全目标逆推','局部时间递推','整数参数核对'])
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
 if(j===1)h=plate+h.replace(title,'博弈决策的路径与环<br>及最大度二的精确检验阶数');
 h=h.replace(/<!--([a-z]+)-->/g,(_,v)=>figures[v]());
 assert(!h.includes('TGXQ')&&!h.includes('$'));
 return '<section id="sec-'+j+'"><header><b>博弈决策的张量几何　/　第二十七稿</b><span>'+secs[ix]+'</span></header><article>'+h+'</article><footer><a href="#sec-2">'+(j===1?'数学研究　·　阅读目录':title)+'</a><b>'+String(j).padStart(2,'0')+' <small> / 50</small></b></footer></section>';
}
const base=head+parts.map(page).join('\n')+'</body></html>';
assert.deepEqual(tags,Array.from({length:71},(_,i)=>i+1));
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
