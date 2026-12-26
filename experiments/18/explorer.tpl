<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline'">
<title>第十八稿 · 检验阶数与反先</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#173c40;background:#f3f6f4;font:15px/1.66 system-ui,'Microsoft YaHei',sans-serif;--a:#035e58;--b:#a74624;--muted:#506863;--line:#d5e1dc}main{max-width:1020px;margin:28px auto;padding:0 22px}h1,h2,p{margin:0}h1,h2{font-family:SimSun,'Noto Serif SC',serif}h1{font-size:clamp(24px,4.5vw,36px)}h2{font-size:21px;color:#123b3e;margin-bottom:5px}small{font-size:13px;color:var(--muted)}header small{font-weight:600;color:var(--a);letter-spacing:.08em}header{margin:0 0 17px}
section{background:#fff;border:1px solid var(--line);border-radius:11px;padding:23px;margin:14px 0}nav,.choices{display:flex;gap:9px;flex-wrap:wrap;align-items:center;margin:14px 0}button,select{font:inherit;border-radius:6px;border:1px solid #a1b9b4;background:white;color:var(--a);padding:6px 14px;cursor:pointer}button[aria-pressed=true],button:hover{background:var(--a);border-color:var(--a);color:white}input{accent-color:var(--a);cursor:pointer;width:100%;margin:8px 0}label{font-weight:600;display:block}output{font:600 20px Georgia;color:var(--b);margin-left:9px}.grid{display:grid;grid-template-columns:5fr 4fr;gap:24px}.read{background:#edf5f0;padding:14px;border-radius:7px}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:18px 0}article{background:#edf4f1;padding:12px 15px;border-radius:5px}article b{display:block;font-size:25px;line-height:1.5;color:var(--a)}article.bad{background:#faf1e8}article.bad b,.rust{color:var(--b)}svg{display:block;width:100%;height:auto;margin:15px 0}hr{border:0;border-top:1px solid var(--line);margin:18px 0}table{width:100%;border-collapse:collapse;text-align:left;font-variant-numeric:tabular-nums}td,th{padding:8px;border-bottom:1px solid var(--line)}th{font-weight:600;color:var(--a)}tr.active{background:#e8f3ef}td:not(:first-child),th:not(:first-child){text-align:right}.explain{border-left:3px solid var(--b);padding:10px 13px;background:#fcf7ef;margin-top:16px}.keys{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:19px 0}.keys label{color:var(--muted)}.note{color:var(--muted);font-size:14px}.scroller{overflow-x:auto} [hidden]{display:none!important} footer{font-size:13px;color:var(--muted)}
@media(max-width:720px){main{padding:0 12px;margin:18px auto}section{padding:15px}.grid{grid-template-columns:1fr;gap:14px}.stats{gap:5px}article{padding:8px}article b{font-size:19px}small{font-size:12px}button{padding:6px 9px}th,td{padding:5px;font-size:13px}nav{gap:5px}.keys{grid-template-columns:repeat(2,1fr)}h2{font-size:19px}}
</style>
<main><header><small>博弈决策的张量几何　/　18　/　离线实验</small><h1>二体交互能藏住多大的损失？</h1></header>
<nav><button data-panel="cycle">五环反例</button><button data-panel="match">高阶差分</button><button data-panel="prep">稳定反先</button></nav>
<section id="cycle">
<h2>在同一局面上多查一阶</h2><p>所有位置都归乙，甲能点名乙的一条边，由乙选择交出一端。先比较第 14 与 15 阶。每一阶都包含更小的目标组。</p>
<div class="grid"><div><div class="choices"><label for="m">五环数</label><select id="m"><option value="2">2 环 · 5 轮</option><option value="3" selected>3 环 · 7 轮</option></select></div><div id="graph"></div>
<p class="note">绿色点组成目标 B。甲首轮点名棕色的独立边，拿到 a 或 b。图中目标保持不变。</p></div>
<div><div class="choices"><button id="prev">低一阶</button><button id="next">临界阶</button><button id="all">全部目标</button></div>
<label for="k">检查到第 <output id="kLabel"></output> 阶</label><input id="k" type="range" min="1" max="17" value="14">
<div class="read" aria-live="polite"><small id="caption"></small><h2 id="sign"></h2><p id="detail"></p></div></div></div>
<hr><h2>首轮后，各目标的终局保证怎样变化？</h2>
<div class="scroller"><table><thead><tr><th>行动</th><th>下降</th><th>不变</th><th>上升</th><th>首降阶数</th></tr></thead><tbody id="tb"></tbody></table></div>
<p class="note">表中每行固定一个实际后继。乙交出同类的其他端点会得到相同计数。末列始终按全部目标计算。</p>
<div class="explain" id="explain"></div>
<h2 style="margin-top:18px">损失出现在多大的目标组？</h2>
<div id="bars"></div>
<p class="note">每列为恰好该大小的目标。棕色是点独立边的损失组数，绿色是点环边的损失组数。淡色表示超过当前截断，纵轴取 log(1 + 组数)。</p></section>
<section id="match" hidden><h2>把每对分开，再让它们共用轮数</h2>
<p>图由互不相交的边组成，起初全归乙。终局在一组目标内能保证的持有数，等于组中完整对数与轮数的较小值。</p>
<div class="keys"><div><label for="pairs">总对数 <output id="np"></output></label><input id="pairs" type="range" min="2" max="12" value="8"></div><div><label for="turns">剩余轮数 <output id="nt"></output></label><input type="range" min="1" max="12" value="1" id="turns"></div></div>
<div class="stats" id="matchStats"></div><div id="curve"></div><div class="read" id="rank"></div>
<p class="explain" id="mix"></p></section>
<section id="prep" hidden><h2>从乙先施压，到甲稳定取得</h2><p>每对彼此独立。甲准备时每交出一点付 1。兑现时每轮必须多拿一点，且不给乙留下立即点名的边。比较第 39、40 页的两种情形。</p>
<div class="choices"><button id="short">三轮缺口</button><button id="long">再多一轮</button><button id="reuse">净增为零</button></div><div id="controls" class="keys"></div>
<div class="stats" id="ps"></div><div class="read" id="analysis" aria-live="polite"></div><div id="path"></div><div id="net" class="explain"></div>
<p class="note">累计加价是兑现期每轮最坏单组损失的和。它与准备期交出的位置分开计算。完整检验下起点乙严格主动，且兑现期零加价，才标为严格反先。</p></section>
<footer>博弈决策的高阶战略关联与主动权的几何演化　·　数据由随稿程序计算　·　无需联网</footer></main>
<script>
const data=__CYCLES__;
const $=id=>document.getElementById(id), val=id=>Number($(id).value), num=x=>x.toLocaleString('zh-CN');
const teal='#09645e',red='#a74624',grey='#637d77';
function svg(h,s,label){return '<svg viewBox="0 0 540 '+h+'" role="img" aria-label="'+label+'">'+s+'</svg>'}
function rect(x,y,w,h,c){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="2"/>'}
function dot(x,y,t,c){return '<circle cx="'+x+'" cy="'+y+'" r="13" fill="'+c+'"/>'+txt(x,y+5,t,'white',14)}
function txt(x,y,t,c=grey,k=14){return '<text x="'+x+'" y="'+y+'" font-size="'+k+'" fill="'+c+'" text-anchor="middle">'+t+'</text>'}
function line(a,b,c=grey){return '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+c+'" stroke-width="2.3"/>'}
function card(t,x,neg=false){return '<article class="'+(neg?'bad':'')+'"><small>'+t+'</small><b>'+x+'</b></article>'}
function cycle(k){
 const m=val('m'),d=data[m-1],threshold=m*5;
 let g='';
 for(let j=0;j<m;j++) {
  let points=Array.from({length:5},(_,i)=>[(j+.5)*420/m+50*Math.sin(2*Math.PI*i/5),80-50*Math.cos(2*Math.PI*i/5)]);
  g+=points.map((p,i)=>line(p,points[(i+1)%5])).join('')+points.map((p,i)=>dot(...p,1+j*5+i,teal)).join('');
 }
 $('graph').innerHTML=svg(166,g+line([450,79],[520,79],red)+dot(450,79,'a',red)+dot(520,79,'b',red)+txt(210,159,'目标 B · '+threshold+' 个位置',teal,16)+txt(483,122,'独立边',red,16),'五环与独立边');
 $('k').max=d.n;$('k').value=k;$('kLabel').textContent=k;
 const sums={};
 $('tb').innerHTML=['pair','cycle','wait'].map((name,i)=>{
  const b=d.branches[name],z=b.by_size.slice(1,k+1).reduce((t,row)=>t.map((v,j)=>v+row[j]),[0,0,0]);sums[name]=z;
  return '<tr class="'+(!i?'active':'')+'"><td>'+['独立边','环边','等待'][i]+'</td><td>'+num(z[0])+'</td><td>'+num(z[1])+'</td><td>'+num(z[2])+'</td><td>'+b.first_loss+'</td></tr>';
 }).join('');
 const plus=Object.values(sums).some(z=>!z[0]&&z[2]);
 $('caption').textContent='已查 '+num(sums.pair.reduce((x,y)=>x+y))+' / '+num(d.nonempty)+' 组';
 $('sign').textContent=plus?'甲严格主动':'双方均无严格主动权';
 $('detail').textContent=plus?'点独立边时，检验范围内的全部旧保证都在，且必有单点改善。':'无论先点哪类边，都有旧保证丢失。等待也无法严格改善。';
 $('explain').textContent='甲对 B 的终局保证从 '+d.h+' 降到 '+(d.h-1)+'。'+(k<threshold?'第 '+k+' 阶看不到这项损失。':k===threshold?'这一阶第一次查到目标 B。':'另一个损失目标是在 B 的基础上加入乙保留的那个独立端点。');
 const w=510/d.n;let b='';
 for(let j=1;j<=d.n;j++){
  let x=15+(j-.5)*w;
  for(let [z,name,color] of [[-1,'pair',red],[1,'cycle',teal]]){
   let v=d.branches[name].by_size[j][0],h=20*Math.log(1+v);
   if(v)b+=rect(x+z*5-4,115-h,8,h,j<=k?color:'#c8d3d0')+txt(x+z*6,108-h,v,j<=k?color:grey,11);
  }
  b+=txt(x,134,j,j===k?red:grey,12);
 }
 $('bars').innerHTML=svg(147,b+line([12,116],[528,116]),'不同目标大小下的损失次数');
}
$('m').onchange=$('prev').onclick=()=>cycle(val('m')*5-1);
$('next').onclick=()=>cycle(val('m')*5);$('all').onclick=()=>cycle(val('m')*5+2);$('k').oninput=()=>cycle(val('k'));
function comb(n,k){let x=1;for(let i=1;i<=k;i++)x=x*(n-i+1)/i;return Math.round(x)}
function match(){
 const m=val('pairs'),h=val('turns');
 let c=m>h?(-1)**(m-h)*comb(m-2,h-1):0;
 $('np').textContent=m;$('nt').textContent=h;
 $('matchStats').innerHTML=card('最高非零阶数',m>h?2*m:2)+card('全体目标系数',c,true)+card('本例最小判定阶数',m>h?2*h:1);
 let g=txt(270,19,'横轴为完整目标对的数量，图上数字为保证值',teal,15);
 for(let j=0;j<=m;j++){let v=Math.min(j,h),x=30+480*j/m,y=146-100*v/Math.min(m,h);
 g+=rect(x-9,y,18,146-y,j>h?red:teal)+txt(x,y-6,v,teal)+txt(x,166,j)}
 $('curve').innerHTML=svg(180,g+line([10,146],[530,146]),'保证值与完整对数');
 $('rank').textContent=(m>=2*h?'两侧各放至少 '+h+' 个完整对时，切口秩为 '+(h+1)+'。':'整对计数只需至多 '+(h+1)+' 个记录。本例放不下两侧各 '+h+' 对。')+(h===1?'若每对各拆一端到切口两侧，秩变成 '+num(2**m-1)+'。':'将剩余轮数改成 1 可比较拆对切口。');
 $('mix').textContent=m>h?'完整对数在第 '+h+' 对后达到上限。全体 '+(2*m)+' 点的混合差分为 '+c+'。只用 '+(2*h)+' 阶检验就能识别本局没有严格主动权。':'轮数足以逐对取得，全部完整对的贡献可以相加，二阶以上系数均为零。';
}
$('pairs').oninput=$('turns').oninput=match;
const names=['甲方整边 p','乙方整边 q','双方各一端','剩余轮数 H','兑现轮数 r'];
$('controls').innerHTML=names.map((t,i)=>'<div><label for="x'+i+'">'+t+' <output id="z'+i+'"></output></label><input type="range" min="'+(i<3?0:1)+'" max="'+[4,5,4,15,8][i]+'" id="x'+i+'"></div>').join('');
function prep(seed){
 const [p,q,s,h,r]=names.map((_,i)=>{const e=$('x'+i);if(seed)e.value=seed[i];$('z'+i).textContent=e.value;return +e.value});
 const b=Math.max(0,r-q),D=p+b,m=p+q+s,L=p+q>h?r:0,ok=D+r<=h&&r<=m,opp=p>0&&p<=h;
 $('ps').innerHTML=card('最少准备轮数',ok?D:'—')+card('最低交出费',ok?D:'—')+card('最低累计加价',ok?L:'—',L>0&&ok);
 $('analysis').textContent=(opp?'起点由乙严格主动。':'起点不满足乙严格主动。')+(!ok?(r>m?'边数不够，无法兑现。':'时间不足，至少要 '+(D+r)+' 轮。'):((opp?(L?'可付费反先。':'可严格反先。'):'可以稳定施压。')+'先拆 '+p+' 条甲方边，再额外腾空 '+b+' 条边，随后连续兑现 '+r+' 轮。'));
 let g='';
 if(ok){
  let last=null;
  for(let j=0;j<=D+r;j++){
   let a=2*p+s-Math.min(j,D)+Math.max(j-D,0),x=23+494*j/(D+r),y=120-96*a/Math.max(1,2*p+s,r);
   if(last)g+=line(last,[x,y],j>D?teal:red);
   last=[x,y];g+=txt(x,y-6,a,j>D?teal:red)+txt(x,144,j);
  }
  g+=txt(270,169,'横轴为已走轮数，折线上标出甲持有的点数',grey,14)
 }
 $('path').innerHTML=ok?svg(180,g,'甲的点数如何变化'):'';
 $('net').textContent=ok?'相对刚拆完甲方整边的时点，净增 '+Math.min(q,r)+' 个位置。相对起点，持有数从 '+(2*p+s)+' 变为 '+(p+s+Math.min(q,r))+'。':'试着增加剩余轮数或减少兑现要求。';
}
names.forEach((_,i)=>$('x'+i).oninput=()=>prep());
$('short').onclick=()=>prep([1,3,0,3,2]);$('long').onclick=()=>prep([1,3,0,4,2]);$('reuse').onclick=()=>prep([1,0,1,5,2]);
const panels=[...document.querySelectorAll('nav button')];
for(const b of panels)b.onclick=()=>{for(const el of panels){$(el.dataset.panel).hidden=el!==b;el.setAttribute('aria-pressed',String(el===b))}};
panels[0].click();cycle(14);match();prep([1,3,0,3,2]);
</script></html>
