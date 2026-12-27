const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {marked}=require(path.join(nm,'marked')), {chromium}=require(path.join(nm,'playwright'));
const kd=process.env.KATEX_HOME||'../../../.local/katex-0.16.22/package';
const katex=require(path.resolve(kd,'dist/katex.min.js'));
const read=p=>fs.readFileSync(p,'utf8').replace(/\r/g,'');
const title='博弈决策的目标压缩与森林上的精确匹配界';
const src=read('../../markdown/'+title+'.md'),parts=src.trim().split(/\n\n(?=## )/);
assert.equal(parts.length,46);
const tmp='tmp/pdfs/';fs.mkdirSync(tmp,{recursive:true});fs.mkdirSync('../../pdf/',{recursive:true});
const css=read(kd+'/dist/katex.min.css').replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,(_,file)=>{
 const b64=fs.readFileSync(path.join(kd,'dist',file)).toString('base64');
 return 'src:url(data:font/woff2;base64,'+b64+') format("woff2")'
});
const head='<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=795"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; font-src data:; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'"><title>'+title+' · 第二十四稿</title><style>'+css+'\n'+read('typeset.css')+'</style><!-- '+read(kd+'/LICENSE')+' --><body>';
const plate='<svg class="plate" viewBox="0 0 660 127" xmlns="http://www.w3.org/2000/svg" aria-label="条件应手与分支">'+
'<text x="0" y="70" font-family="Georgia" font-size="82" fill="#13514d">24</text><line x1="125" y1="11" x2="125" y2="87" stroke="#86a7a0"/>'+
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
const grow=()=>drawGraph('两个早已暴露的新目标使旧目标进入 U',132,
 [[54,59,'c₁'],[176,59,'z₁'],[330,59,'y',clay],[484,59,'z₂'],[606,59,'c₂']],
 [[0,1],[1,2,clay],[2,3,clay],[3,4]],txt(330,112,'两侧都已接到覆盖　·　把 y 纳入 U',sea,16),[2]);
const freeze=()=>drawGraph('剩余旧点只能对应一个暴露点',129,
 [[107,35,'c'],[244,35,'z'],[381,35,'z'],[107,96,'y',clay],[244,96,'y',clay],[381,96,'y',clay]],
 [[0,3],[1,4],[2,5]],line(449,14,449,112)+txt(541,40,'F 或 L 中的点',sea)+txt(541,101,'不同的旧邻点',clay));
const sync=()=>stream('投影两种取得的计费方法',['触及区域','固定模拟回答','只交出差集'],74);
const finish=()=>fig('获得最后一分的三种方式',84,bg(84)+tag(14,24,180,'改用 c 的新邻点')+txt(219,47,'或',grey,14)+tag(242,24,180,'改用 z 的邻点')+txt(444,47,'或',grey,14)+tag(466,24,180,'沿用原边',clay));
const border=()=>drawGraph('只计 W 会漏掉相邻边',131,
 [[66,37,'c₁'],[197,37,'z₁'],[328,37,'y',clay],[459,37,'z₂'],[590,37,'c₂'],[197,98,'r',clay]],
 [[0,1],[1,2,clay],[2,3,clay],[3,4],[1,5]],txt(421,101,'z₁ 属于 L　　　　z₂ 属于 W',sea,16),[1]);
const choose=()=>drawGraph('同一目标邻点，选择清除费最低者',135,
 [[93,67,'u',clay],[243,34,'z'],[243,101,'z'],[336,34,'',grey,9],[336,78,'',grey,9],[336,113,'',grey,9]],
 [[0,1,sea],[0,2],[1,3],[2,4],[2,5]],tag(407,17,210,'一枚私有邻点　留')+txt(512,103,'两枚私有邻点',grey),[1]);
const swap=()=>fig('接到代表后始终保留它',132,bg(132)+line(174,65,285,34)+line(174,65,285,98)+line(356,34,453,34)+line(356,98,453,98)+tag(16,48,165,'请求 u 与代表')+tag(261,16,120,'答 u')+tag(261,80,120,'答代表',clay)+tag(442,16,196,'沿原分支继续')+tag(442,80,196,'保留代表，不再取 u',clay));
const pack=()=>drawGraph('相隔足够远并有相同最坏费用的边',130,
 [[45,41,''],[140,41,''],[275,41,''],[370,41,''],[500,41,''],[595,41,''],
 [115,91,'',clay,9],[166,91,'',clay,9],[345,91,'',clay,9],[396,91,'',clay,9],[570,91,'',clay,9],[620,91,'',clay,9]],
 [[0,1],[2,3],[4,5],[1,6],[1,7],[3,8],[3,9],[5,10],[5,11]],
 txt(218,48,'···',grey,19)+txt(445,48,'···',grey,19)+txt(300,118,'每对最慢三轮，最后一对只需要一轮',sea,15));
const memory=()=>stream('压缩状态的两个要素',['在手计分点 I','曾收过的新点 D','可推回实际持有'],78);
const paid=()=>drawGraph('两组旧点的费用记录',151,
 [[81,54,'x'],[275,54,'z'],[178,113,'',clay,12],[359,113,'',clay,12],[413,113,'',clay,12]],
 [[0,2],[1,2],[1,3],[1,4]],txt(163,25,'一次交出，以后不再重复计费',sea,15)+tag(451,30,186,'先得 x　交出 1 点')+tag(451,84,186,'再得 z　交出 2 点',clay));

function unit(counts,special=[],title='从一条骨架边到两个中心'){
 let pts=[[68,55,'tᵢ'],[151,55,'cᵢ'],[237,55,'z'],[330,55,'u',clay],[423,55,'z'],[509,55,'cⱼ'],[592,55,'tⱼ'],[330,124,'w']];
 let ex=txt(88,128,counts[0],clay,15)+txt(572,128,counts[1],clay,15)+line(68,72,68,106)+line(592,72,592,106);
 return drawGraph(title,151,pts,[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[3,7]],ex,special);
}
const twocentres=()=>unit(['另接三枚私叶','另接五枚私叶'],[2,4]);
const skeleton=()=>unit(['至多五枚私叶','至多五枚私叶'],[3]);
const branchcost=()=>fig('三种路径的累计用时',98,bg(98)+tag(21,13,176,'1 轮　净增一')+tag(241,13,176,'5 轮　净增一')+tag(461,13,176,'9 轮　净增二',clay)+txt(109,78,'余下一个分量',grey,14)+txt(329,78,'余下一个分量',grey,14)+txt(549,78,'余下至多两个分量',clay,14));
const account=()=>fig('登记两种途径',124,bg(124)+line(149,62,267,31)+line(149,62,267,93)+line(368,31,465,31)+line(368,93,465,93)+tag(14,44,157,'首问 cᵢ 与 tᵢ')+tag(231,13,177,'有可分配的臂')+tag(231,75,177,'没有可分配的臂',clay)+tag(454,13,180,'给 cᵢ，分配连接')+tag(454,75,180,'给 tᵢ，清除私叶',clay));
const double=()=>drawGraph('双占连接的两端中心都必须空缺',123,[[60,44,'cᵢ',grey],[192,44,'z',clay],[330,44,'u',grey],[468,44,'z',clay],[600,44,'cⱼ',grey]],[[0,1],[1,2],[2,3],[3,4]],txt(75,102,'中心对空缺',grey)+txt(585,102,'中心对空缺',grey)+txt(330,102,'两臂在手，得到两分',clay,16),[1,3]);
const charge=()=>stream('每个分配的连接至少导致两次交出',['交出旧点 u','取得一臂后交出它','中心登记完成'],95);
const lock=()=>drawGraph('缺少 w 的特殊连接',131,
 [[58,42,'cᵢ'],[192,42,'z',clay],[330,42,'u',grey],[468,42,'z'],[602,42,'cⱼ']],
 [[0,1],[1,2],[2,3],[3,4]],txt(330,107,'首次取得一臂　·　u 从此无法再取得',clay,16)+line(20,75,636,75),[1]);
const roots=()=>drawGraph('断开封锁边后的两棵有根树',160,
 [[261,33,'i',clay],[399,33,'j',clay],[140,83,''],[225,127,''],[525,82,''],[432,127,''],[600,126,''],[56,127,'']],
 [[0,2],[0,3],[2,7],[1,4],[1,5],[4,6]],txt(330,39,'×',clay,24)+txt(330,137,'分配给子点',grey,14));
const stairs=()=>{
 let b=bg(160),t=[22,19,16,13,10,10];for(let i=0;i<6;i++){
 let x=46+i*105,y=110-(t[i]-8)*5;
 b+=box(x,y,62,120-y,i>=4?clay:sea,3)+txt(x+31,y-8,t[i],sea,16,'middle',700)+txt(x+31,144,(26+i)+' 轮',grey,14)
 }
 return fig('五个中心时最少保留的新目标数',160,b)
};
const reserve=()=>drawGraph('附加路径只有 g 最初在手',98,[[70,49,'g',clay],[180,49,'a'],[290,49,'b']],[[0,1],[1,2]],tag(361,31,266,'独立时至多一分，末轮能拿两分'));

const nine=()=>drawGraph('一棵九点树要求归还新点',146,
 [[98,45,'0'],[231,45,'1'],[364,45,'5'],[497,45,'6'],[601,45,'7'],[44,110,'2',clay],[98,110,'3',clay],[152,110,'4',clay],[497,110,'8',clay]],
 [[0,1],[1,2],[2,3],[3,4],[0,5],[0,6],[0,7],[3,8]],txt(330,115,'棕色私叶均不计分',clay));
function mapE(active){
 let pts=[[137,123,'0'],[52,50,'1'],[260,123,'2'],[53,204,'3'],[168,204,'4'],[260,42,'5'],[385,123,'6',clay],[498,123,'7'],[601,123,'8'],[385,205,'9']];
 let edges=[[0,1],[0,2],[0,3],[3,4],[2,5],[2,6],[6,7],[7,8],[6,9]];
 let extra=txt(118,55,'+2',grey,15)+txt(58,246,'+3',grey,15)+txt(308,47,'+2',grey,15)+txt(601,82,'+1',grey,15)+txt(510,39,'加号为初始私叶数',grey,15)+tag(456,187,177,active?'可再请求 6、9':'起点不能问 6、9',clay);
 if(active)pts=pts.map(([x,y,s,c],i)=>[x,y,s,[0,8].includes(i)?clay:sea]);
 return drawGraph(active?'只剩一轮时的两个在手点':'十八点树的目标与清除费用',262,pts,edges,extra,[6,9])
}
const eighteen=()=>mapE(false);
const rescue=()=>mapE(true);
const marker=()=>drawGraph('删去唯一的末轮代表会损失一分',81,[[46,40,'r',clay],[176,40,'z'],[306,40,'c']],[[0,1],[1,2]],txt(484,47,'删除 z 后，甲再也不能点 zc',clay),[1]);
const figures={turn,cost,grow,freeze,sync,finish,border,choose,swap,pack,memory,paid,twocentres,skeleton,branchcost,account,double,charge,lock,roots,stairs,reserve,nine,eighteen,rescue,marker};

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
 if(j===1)h=plate+h.replace(title,'博弈决策的目标压缩<br>与森林上的精确匹配界');
 h=h.replace(/<!--([a-z]+)-->/g,(_,v)=>figures[v]());
 assert(!h.includes('TGXQ')&&!h.includes('$'));
 return '<section id="sec-'+j+'"><header><b>博弈决策的张量几何　/　第二十四稿</b><span>'+secs[ix]+'</span></header><article>'+h+'</article><footer><a href="#sec-2">'+(j===1?'数学研究　·　阅读目录':title)+'</a><b>'+String(j).padStart(2,'0')+' <small> / 46</small></b></footer></section>';
}
const base=head+parts.map(page).join('\n')+'</body></html>';
assert.deepEqual(tags,Array.from({length:62},(_,i)=>i+1));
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
