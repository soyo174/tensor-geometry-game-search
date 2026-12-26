const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {marked}=require(path.join(nm,'marked')), {chromium}=require(path.join(nm,'playwright'));
const kd=process.env.KATEX_HOME||'../../../.local/katex-0.16.22/package';
const katex=require(path.resolve(kd,'dist/katex.min.js'));
const read=p=>fs.readFileSync(p,'utf8').replace(/\r/g,'');
const title='博弈决策的高阶战略关联与主动权的几何演化';
const src=read('../../markdown/'+title+'.md'),parts=src.trim().split(/\n\n(?=## )/);
assert.equal(parts.length,48);
const tmp='tmp/pdfs/';fs.mkdirSync(tmp,{recursive:true});fs.mkdirSync('../../pdf/',{recursive:true});
const css=read(kd+'/dist/katex.min.css').replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,(_,file)=>{
 const b64=fs.readFileSync(path.join(kd,'dist',file)).toString('base64');
 return 'src:url(data:font/woff2;base64,'+b64+') format("woff2")'
});
const head='<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=795"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; font-src data:; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'"><title>'+title+' · 第十八稿</title><style>'+css+'\n'+read('typeset.css')+'</style><!-- '+read(kd+'/LICENSE')+' --><body>';
const plate='<svg class="plate" viewBox="0 0 660 127" xmlns="http://www.w3.org/2000/svg" aria-label="合格承诺、应手与延拓">'+
'<text x="0" y="70" font-family="Georgia" font-size="82" fill="#13514d">18</text><line x1="125" y1="11" x2="125" y2="87" stroke="#86a7a0"/>'+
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
function ring(cx,cy,r,k,colors=[],l=13){
 const a=Array.from({length:5},(_,i)=>[cx+r*Math.sin(2*Math.PI*i/5),cy-r*Math.cos(2*Math.PI*i/5)]);
 return a.map((p,i)=>link(...p,...a[(i+1)%5],'#809e99')).join('')+a.map((p,i)=>dot(...p,k?String(i+k):'',colors[i]||sea,l)).join('')
}
function pairs(){
 let z=bg(157);
 for(let t=0;t<3;t++){
   const x=120+t*210;
   z+=link(x-43,68,x+43,68)+dot(x-43,68,1+t*2,t?sea:clay,19)+dot(x+43,68,2+t*2,t?sea:clay,19);
 }
 return fig('先点第一对，其余两对共享最后一轮',157,z+txt(120,28,'第一轮点名',clay)+txt(435,28,'原本可以连续两轮点名',sea)+line(246,105,619,105,sea)+txt(120,133,'得到 1 或 2',clay)+txt(435,133,'剩余一轮，最多从这四点中再拿一点',sea))
}
function turn(){
 return fig('乙先行动的三层选择',142,bg(142)+line(126,70,199,36)+line(126,70,199,106)+line(298,36,427,36)+line(298,106,348,106)+tag(20,52,106,'乙先行动')+tag(194,18,110,'点名',clay)+tag(194,88,110,'放行')+tag(392,18,225,'甲交出所点的一端',clay)+tag(342,88,293,'甲等待、交出，或点名让乙交出'))
}
function chain(){
 let z=bg(147);
 const xs=[75,245,415,585];
 for(let i=0;i<4;i++){
    const x=xs[i]; if(i<3)z+=line(x+25,80,x+145,80)+txt(x+139,85,'▶',sea,12)+txt(x+85,66,'完整对',sea,14);
    z+=dot(x,80,i,sea,20)+txt(x,124,['尚未取得','已有一对','已有两对','达到上限'][i],grey,14);
 }
 return fig('三轮时只需记饱和计数',147,z+txt(330,25,'三轮上限　·　遇见不完整的一对，记录保持原值',grey,15))
}
function split(){
 let z=bg(164)+line(330,20,330,144,'#c0d2cc');
 for(let t=0;t<2;t++){
    const x=165+330*t;
    for(let i=0;i<4;i++){
      let a=x-99+i*66;
      z+=link(a,65,a,119,grey)+dot(a,65,i+1,sea,13)+dot(a,119,i+1,clay,13);
    }
    z+=txt(x,27,t?'每对都横跨切口':'按整对分组',sea,16,'middle',600);
    z+='<path d="'+(t?'M381 92H608':'M165 39V148')+'" stroke="#aa4c29" stroke-dasharray="4 4" stroke-width="2"/>';
 }
 return fig('四对位置的两种指标划分，虚线为切口',164,z)
}
function cycles(){
 let z=bg(196)+txt(246,27,'目标 B　·　三条五环，共十五点',sea,16,'middle',600)+txt(565,27,'独立的一对',clay,16,'middle',600);
 for(let j=0;j<3;j++)z+=ring(88+j*155,108,52,5*j+1);
 z+=line(482,39,482,174)+link(541,102,603,102,clay)+dot(541,102,'a',clay)+dot(603,102,'b',clay);
 return fig('三个五环与独立边',196,z)
}
function exclude(){
 let z=bg(172)+ring(88,80,46,1,[clay,sea,sea,'#98aca8','#98aca8'])+ring(250,80,46,6)+ring(410,80,46,11);
 z+=link(534,70,597,70)+dot(534,70,'a',sea)+dot(597,70,'b',sea);
 return fig('收到 1 后，可选 2、3 与另外两环和独立边作为目标',172,z+txt(88,155,'收到 1，选 2 和 3',clay,14)+txt(330,155,'另两个环全部选入',sea,14)+txt(566,155,'整对选入',sea,14))
}
function trim(){
 let z=bg(145)+line(122,44,539,44)+line(122,101,539,101);
 for(let i=0;i<3;i++){
   const x=22+210*i;z+=tag(x,26,190,['高侧原保证','保留高值不降','高值至多少掉 j'][i])+tag(x,83,190,['低侧原保证','低值不增加','低值恰好少掉 j'][i],clay);
 }
 return fig('先固定较高保证，再从较低端删去 j 项旧目标',145,z)
}
function cover(){
 let z=bg(123);
 for(let i=0;i<2;i++){
   let x=190+i*130; for(let j=0;j<5;j++)if((j+i*2)%5<3||j===4) z+=line(x,32,130+83*j,92);
   z+=dot(x,32,i?'b':'c',clay,15);
 }
 for(let i=0;i<5;i++)z+=dot(130+83*i,92,i===4?'y':i+1,i===4?'#788783':sea,14);
 return fig('每个相关邻点有足够多的已保留邻点',123,z+txt(604,37,'h = 2',clay)+txt(565,96,'可删目标 y',grey,15))
}
function timeline(){
 let z=bg(170),labels='';
 const k=[3,2,1,0,1,2],tags=['起点','脱险','交出','交出','取得','取得'];
 for(let i=0;i<6;i++){
    let x=68+105*i,y=120-28*k[i];if(i>0)z+=link(x-105,120-28*k[i-1],x,y,i>3?sea:'#b07150');
    labels+=dot(x,y,k[i],i>3?sea:clay,14)+txt(x,153,tags[i],grey,14);
 }
 return fig('五轮内甲持有点数的变化',170,z+labels+txt(592,32,'甲的持有数',sea,15,'end')+txt(542,50,'从第 4 轮兑现',grey,14,'end'))
}
function star(){
 let z=bg(158);
 for(let [x,y] of [[64,108],[133,34],[206,112]])z+=link(134,90,x,y)+dot(x,y,'1',sea,15);
 z+=dot(134,90,'9',sea,20)+link(302,84,366,84)+dot(302,84,'乙',clay)+dot(366,84,'乙',clay);
 z+=line(420,18,420,139)+tag(448,28,185,'交中心　1 轮，费 9',clay)+tag(448,91,185,'交叶子　3 轮，费 3');
 return fig('甲方星图和乙方独立边',158,z+txt(135,142,'甲各点的交出费',grey,14)+txt(334,142,'兑现时点名',grey,14))
}
const figures={pairs,turn,chain,split,cycles,exclude,trim,cover,timeline,star};
const secs=["研究问题与主要结论","阅读路径","三对位置","原始规则","保证值与费用","几何方向","保证张量","高阶混合差分","整对排列","拆对排列","匹配上的精确值","严格主动权","点名的价格","十七点局面","安全取得","覆盖与最后一轮","独立边的损失","环上的损失","五环族","目标抽样","一般图的统一上界","持续受压","可释放顶点","取得目标的缩减","外部持有","可删的旧目标","覆盖与邻点","小覆盖见证","双向比较","差值的保留","充分阶数","形变度量","逐轮与累计损失","稳定施压","约束逆推","准备时间","交出费用","时间缺口","联合边界","净得与持续长度","时间与费用的冲突","程序设计","系数与秩","核验缩减构造","五环轨道","逆推与费用复核","结论与边界","文献与材料"];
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
 h=h.replace(/<!--([a-z]+)-->/g,(_,v)=>figures[v]());
 assert(!h.includes('TGXQ')&&!h.includes('$'));
 return '<section id="sec-'+j+'"><header><b>博弈决策的张量几何　/　第十八稿</b><span>'+secs[ix]+'</span></header><article>'+h+'</article><footer><a href="#sec-2">'+(j===1?'数学研究　·　阅读目录':title)+'</a><b>'+String(j).padStart(2,'0')+' <small> / 48</small></b></footer></section>';
}
const base=head+parts.map(page).join('\n')+'</body></html>';
assert.deepEqual(tags,Array.from({length:49},(_,i)=>i+1));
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
