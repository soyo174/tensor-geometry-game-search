const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {marked}=require(path.join(nm,'marked')), {chromium}=require(path.join(nm,'playwright'));
const kd=process.env.KATEX_HOME||'../../../.local/katex-0.16.22/package';
const katex=require(path.resolve(kd,'dist/katex.min.js'));
const read=p=>fs.readFileSync(p,'utf8').replace(/\r/g,'');
const title='博弈决策的路径森林与两倍时限的精确检验定理';
const src=read('../../markdown/'+title+'.md'),parts=src.trim().split(/\n\n(?=## )/);
assert.equal(parts.length,30);
const tmp='tmp/pdfs/';fs.mkdirSync(tmp,{recursive:true});fs.mkdirSync('../../pdf/',{recursive:true});
const css=read(kd+'/dist/katex.min.css').replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,(_,file)=>{
 const b64=fs.readFileSync(path.join(kd,'dist',file)).toString('base64');
 return 'src:url(data:font/woff2;base64,'+b64+') format("woff2")'
});
const head='<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=795"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; font-src data:; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'"><title>'+title+' · 第二十九稿</title><style>'+css+'\n'+read('typeset.css')+'</style><!-- '+read(kd+'/LICENSE')+' --><body>';
const plate='<svg class="plate" viewBox="0 0 660 127" xmlns="http://www.w3.org/2000/svg" aria-label="条件应手与分支">'+
'<text x="0" y="70" font-family="Georgia" font-size="82" fill="#13514d">29</text><line x1="125" y1="11" x2="125" y2="87" stroke="#86a7a0"/>'+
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

 s+=link(x(1),y(2),x(21),y(42),sea);for(let j=1;j<=21;j++)s+=dot(x(j),y(2*j),'',sea,3);
 for(let j=17;j<=21;j++)s+=dot(x(j),y(3*j-4),'',clay,4);
 for(let j of [1,5,10,15,20])s+=txt(x(j),166,j,grey,14);
 s+=txt(611,165,'H',grey,15)+txt(186,31,'路径森林    2H',sea,16,'middle',600)+txt(188,56,'允许环    3H−4，H ≥ 17',clay,16);
 return fig('路径森林与最大度二图比较',178,s);
}
const r=(v,t,c=[],p=[])=>route(t,v,c,t,p);
const figures={growth,
gap:()=>rows('同样补回两枚新点，只有最后两行需要额外处理',[
 ['至多 2t−2','T ＋ 2 ＋ 2 ≤ 2H',[2,4]],
 ['恰好 2t−1','T ＋ 2 ＋ 1 ＝ 2H',[2,4]],
 ['恰好 2t','T ＋ 2 ＋ 0 ＝ 2H',[2,4]]]),
unique:()=>r('1 2 3 4 5 6','从最左端依次配对，三号段不能与二号段共付',[2],[0,2,4]),
block:()=>rows('橙色为原先与所留名单不相邻的两枚旧目标',[
 ['补入一对','h 1 2 g',[0,3],[1]],['沿一对向外补','h 1 2 3 4 g',[0,5],[2]]]),
doubles:()=>r('1 2 g 3 4 · 5 6 h 7 8','中间的一点将五点段两端分给两个双对',[2,8],[0,3,6,9]),
answer:()=>r('1 2 g 3 4 x 5 6 h','保留左边的完整双对，右侧一对备用',[2,5,8],[0,3,6]),
eight:()=>r('a b g 1 2 3 4 5','在连续八点内计分，左边的两点与五点段共用标记 g',[2],[0,3,6]),
four:()=>r('x 1 2 3 4 g','计分中间四点，乙只给第二或第三点',[0,5],[2]),
six:()=>r('A g 1 2 3 4 5 6 h B','六点段两侧的费用分别交给相邻的 A 与 B 收取',[1,8],[2,5]),
equal:()=>r('U₁ g₁ U₂ g₂ U₃ g₃ U₄ g₄','切掉第二条段，右方以两枚旧点作端点',[2],[0,4,6]),
reserve:()=>r('a b g c d h e f i u v j','左边五点组成主任务，末对与最外旧点一起备用',[2,11],[0,3,6,9]),
alone:()=>r('g 1 2 3 h','三点段单独成分量，两侧旧点都只有一个新邻',[0,4])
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
 let h=marked.parse(s.replaceAll('](../experiments/29/','](https://github.com/soyo174/tensor-geometry-game-search/blob/main/experiments/29/'),{gfm:true}).replace(/<p>(TGXQ\d+TTZ)<\/p>/g,(_,t)=>t).replace(/TGXQ(\d+)TTZ/g,(_,v)=>queue[v-1])
 .replace(/<h3>(?=(定理|引理|命题|推论|定义|算法))/g,'<h3 class="law">')
 .replace(/<a href="https/g,'<a target="_blank" rel="noreferrer" href="https');
 if(j===1)h=plate+h.replace(title,'博弈决策的路径森林<br>与两倍时限的精确检验定理');
 h=h.replace(/<!--([a-z]+)-->/g,(_,v)=>figures[v]());
 assert(!h.includes('TGXQ')&&!h.includes('$'));
 return '<section id="sec-'+j+'"><header><b>博弈决策的张量几何　/　第二十九稿</b><span>'+secs[ix]+'</span></header><article>'+h+'</article><footer><a href="#sec-2">'+(j===1?'数学研究　·　阅读目录':title)+'</a><b>'+String(j).padStart(2,'0')+' <small> / 30</small></b></footer></section>';
}
const base=head+parts.map(page).join('\n')+'</body></html>';
assert.deepEqual(tags,Array.from({length:24},(_,i)=>i+1));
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
