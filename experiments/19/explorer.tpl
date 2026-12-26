<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline'">
<title>第十九稿 · 联合检验阶数</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#173c40;background:#f3f6f4;font:15px/1.66 system-ui,'Microsoft YaHei',sans-serif;--a:#035e58;--b:#a74624;--muted:#506863;--line:#d5e1dc}main{max-width:1020px;margin:28px auto;padding:0 22px}h1,h2,p{margin:0}h1,h2{font-family:SimSun,'Noto Serif SC',serif}h1{font-size:clamp(24px,4.5vw,36px)}h2{font-size:21px;color:#123b3e;margin-bottom:5px}small{font-size:13px;color:var(--muted)}header small{font-weight:600;color:var(--a);letter-spacing:.08em}header{margin:0 0 17px}
section{background:#fff;border:1px solid var(--line);border-radius:11px;padding:23px;margin:14px 0}nav,.choices{display:flex;gap:9px;flex-wrap:wrap;align-items:center;margin:14px 0}button,select{font:inherit;border-radius:6px;border:1px solid #a1b9b4;background:white;color:var(--a);padding:6px 14px;cursor:pointer}button[aria-pressed=true],button:hover{background:var(--a);border-color:var(--a);color:white}input{accent-color:var(--a);cursor:pointer;width:100%;margin:8px 0}label{font-weight:600;display:block}output{font:600 20px Georgia;color:var(--b);margin-left:9px}.grid{display:grid;grid-template-columns:5fr 4fr;gap:24px}.read{background:#edf5f0;padding:14px;border-radius:7px}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:18px 0}article{background:#edf4f1;padding:12px 15px;border-radius:5px}article b{display:block;font-size:25px;line-height:1.5;color:var(--a)}article.bad{background:#faf1e8}article.bad b,.rust{color:var(--b)}svg{display:block;width:100%;height:auto;margin:15px 0}hr{border:0;border-top:1px solid var(--line);margin:18px 0}table{width:100%;border-collapse:collapse;text-align:left;font-variant-numeric:tabular-nums}td,th{padding:8px;border-bottom:1px solid var(--line)}th{font-weight:600;color:var(--a)}tr.active{background:#e8f3ef}td:not(:first-child),th:not(:first-child){text-align:right}.explain{border-left:3px solid var(--b);padding:10px 13px;background:#fcf7ef;margin-top:16px}.keys{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:19px 0}.keys label{color:var(--muted)}.note{color:var(--muted);font-size:14px}.scroller{overflow-x:auto} [hidden]{display:none!important} footer{font-size:13px;color:var(--muted)}
@media(max-width:720px){main{padding:0 12px;margin:18px auto}section{padding:15px}.grid{grid-template-columns:1fr;gap:14px}.stats{gap:5px}article{padding:8px}article b{font-size:19px}small{font-size:12px}button{padding:6px 9px}th,td{padding:5px;font-size:13px}nav{gap:5px}.keys{grid-template-columns:repeat(2,1fr)}h2{font-size:19px}}
article b{overflow-wrap:anywhere;font-variant-numeric:tabular-nums}svg text{font-family:inherit}#result{color:var(--a);font-weight:650;font-size:19px}#code{display:block;font-weight:600;color:var(--b)}.grid>*{min-width:0}#growth article b{font:600 16px/1.5 Georgia}#list{max-height:23em;overflow:auto}#witness{border:1px solid #e2e9e5;border-radius:8px}button:focus-visible,input:focus-visible{outline:3px solid #ac662c;outline-offset:2px}.head{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap}@media(max-width:720px){#growth .stats{grid-template-columns:1fr}article b{font-size:17px}#art{max-width:370px;margin:0 auto}#bars{margin:6px 0}h1{font-size:23px}section{padding:13px}} #numbers.long{grid-template-columns:1fr}#numbers.long article{display:flex;justify-content:space-between;align-items:baseline;gap:6px;flex-wrap:wrap}#compare strong{display:block;color:var(--a);font:600 22px/1.6 Georgia;overflow-wrap:anywhere}</style>
<main><header><small>博弈决策的张量几何　/　19　/　离线实验</small><h1>几阶检验能发现这一步的损失？</h1></header>
<nav><button data-panel="four">四轮十四阶</button><button data-panel="growth">超线性下界</button><button data-panel="compare">一般图上界</button></nav>
<section id="four">
<div class="head"><h2>甲先点独立边，拿到 x</h2><small>23 个位置　·　只看非空目标</small></div>
<p>起初所有点都归乙。树枝表示祖先关系，不能同时出现在一条祖孙链上的两点才连成可点名的边。另有一条独立边 xy。</p>
<div class="grid">
<div id="art"><svg id="witness" role="img" aria-label="三棵三层树和独立边。高亮的两棵树构成首个损失见证。" viewBox="0 0 510 207"></svg>
<div class="choices"><small>查看一组损失</small><button data-set="0">A + B</button><button data-set="1">B + C</button><button data-set="2">A + C</button></div>
<div id="goal" class="read"></div></div>
<div>
<label for="order">检验目标大小上限 <output id="k"></output></label>
<input type="range" min="1" max="23" value="13" id="order">
<div class="choices"><button id="low">13 阶</button><button id="next">14 阶</button><button id="full">全部目标</button></div>
<div id="result" aria-live="polite"></div><p class="explain" id="reason"></p>
</div></div>
<div class="stats" id="stats"></div>
<h2>恰好这一阶有多少个受损目标</h2>
<p class="note">深色柱已纳入检验，浅色柱尚未纳入。第一项损失出现在 14 阶。</p>
<svg id="bars" viewBox="0 0 600 152" role="img" aria-label="按目标大小统计的损失数，十四至二十二阶存在损失。"></svg>
<details><summary>查看逐阶逆推表</summary><div id="list"></div></details></section>
<section id="growth" hidden>
<h2>增加树的层数，比较所需轮数与最低检验阶数</h2>
<p>这里使用第 35 页的统一构造，公用点数为零。三棵满二叉树中的任意两棵都会给出一组最小损失。公式按整数计算，大图无需实际生成。</p>
<div class="choices"><button data-depth="8">8 层</button><button data-depth="41">41 层</button><button data-depth="64">64 层</button><button data-depth="100">100 层</button></div>
<label for="depth">每棵树的层数 k <output id="level"></output></label><input type="range" min="2" max="120" value="48" id="depth">
<div class="stats" id="numbers"></div>
<div class="read" id="ratio"></div><svg id="curve" viewBox="0 0 600 210" role="img" aria-label="对数坐标下最低阶数和轮数的比值随层数变化"></svg>
<p class="note">纵轴用十进对数表示比值，水平线对应最低阶数与轮数相同。初段数值偏低，是为覆盖可能的换点路径而预留了较多时间。短时域用第 37 页的单独推论。</p>
<div class="explain" id="width"></div></section>
<section id="compare" hidden>
<h2>同一剩余轮数的两个充分上界</h2>
<label for="time">剩余轮数 H <output id="hours"></output></label><input type="range" min="1" max="40" value="7" id="time">
<div class="read" id="old"></div><div class="explain" id="new"></div>
<p id="lb" style="margin:16px 0"></p>
<p>第十八稿合并各条交出分支。第十九稿先选一个清除后保留的独立集，新目标的数量只在甲点名、乙有两种答复时翻倍。再给相关位置的两个副本各分配一个不同的旧目标。</p>
<p class="note">滑块改变时域。上下界之间仍有空白。只有 H 为 1 时，这里另用末轮判据报告精确值。</p></section>
<footer>第十九稿　·　数据来自 four.json 及正文整数递推　·　无需联网</footer></main>
<script>
const rows=__DATA__,el=id=>document.getElementById(id),q=s=>[...document.querySelectorAll(s)],num=n=>n.toLocaleString('en-US'),stats=a=>a.map(([x,y],i)=>'<article class="'+(i===0?'bad':'')+'"><small>'+x+'</small><b>'+y+'</b></article>').join('');
const sea='#075b54',clay='#ab4e29',grey='#718580';
const ln=(x,y,a,b,c=grey,w=1.5)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>',tx=(x,y,t,c=grey,z=16)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+z+'">'+t+'</text>',dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
function choose(n){
 q('[data-set]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.set===n));
 const set=['AB','BC','AC'][n];let s='';
 for(let i=0;i<3;i++){
   let x=85+170*i,t='ABC'[i],c=set.includes(t)?clay:'#9daea9';
   for(let j of [-1,1]){
     s+=ln(x,27,x+37*j,75,c,2.4);
     for(let k of [-1,1])s+=ln(x+37*j,75,x+37*j+19*k,123,c,2.4)+dot(x+37*j+19*k,123,9,c);
     s+=dot(x+37*j,75,11,c)
   }
   s+=dot(x,27,16,c)+tx(x,33,t,'white',18)
 }
 el('witness').innerHTML=s+ln(217,172,293,172)+dot(217,172,15,sea)+dot(293,172,15,grey)+tx(217,178,'x','white',18)+tx(293,178,'y','white',18)+tx(130,178,'甲已收到',sea,17)+tx(375,178,'乙保留',grey,17);
 el('goal').innerHTML='橙色的 '+set[0]+'、'+set[1]+' 两树共 14 点。原保证 <b>4</b>，先拿 x 后只剩 <b>3</b>。补足预算为 10 时，这组目标由合格变成不合格。'
}
function four(k){
 el('order').value=k;el('k').value=k+' 阶';
 const count=t=>num(rows.slice(0,k).reduce((a,v)=>a+v[t],0));
 el('stats').innerHTML=stats([['保证下降',count('down')],['保持不变',count('equal')],['保证上升',count('up')]]);
 el('result').textContent=k<14?'甲有严格主动权':'双方均无严格主动权';
 el('reason').textContent=k<14?'这一阶还看不见两棵完整树。甲拿到 x 或 y 都会改善一项单点保证，已检验的目标没有损失。':'点独立边会错过一次必要的取得。若改点树上的不可比点，收到哪一点，另外两棵树组成的目标也会受损。';
 let bars='';
 rows.slice(12).forEach((o,i)=>{
   let x=30+54*i,c=o.size<=k?clay:'#cfdbd6',y=120-o.down*.45;
   bars+=ln(x,120,x,y,c,29)+tx(x,y-6,o.down,o.size<=k?clay:grey)+tx(x,145,o.size,sea)
 });
 el('bars').innerHTML=ln(6,120,594,120)+bars;
 el('list').innerHTML='<table><tr><th>阶数</th><th>下降</th><th>不变</th><th>上升</th></tr>'+rows.map(o=>'<tr class="'+(o.size===k?'active':'')+'">'+[o.size,o.down,o.equal,o.up].map(v=>'<td>'+num(v)+'</td>').join('')+'</tr>').join('')+'</table>'
}

function params(k){
 let a=0n,b=1n,B=0n;
 for(let d=1n;d<BigInt(k);d++){
   [a,b]=[b,a+b];let u=(1n<<d)-1n,v=1n+d*b;B+=u<v?u:v
 }
 const H=BigInt(k)*(2n*B+1n)+1n,N=(2n<<BigInt(k))-2n;
 return {B,H,N,r:Number(N)/Number(H)}
}
function growth(k){
 el('depth').value=k;el('level').value=k;
 const o=params(k);el('numbers').classList.toggle('long',k>=67);q('[data-depth]').forEach(btn=>btn.setAttribute('aria-pressed',k===+btn.dataset.depth));
 el('numbers').innerHTML=stats([['最低检验阶数',num(o.N)],['剩余轮数',num(o.H)],['每个中心的叶子数',num(2n*o.B)]]);
 el('ratio').innerHTML='这个实例的最低检验阶数是轮数的 <b>'+num(+o.r.toPrecision(5))+'</b> 倍。对同一轮数的全部一般图，这只是一个下界。';
 let s='',path='',x=t=>62+4.26*(t-2),y=t=>151-19*Math.log10(params(t).r);
 for(let i=-1;i<=6;i++)s+=ln(56,151-19*i,575,151-19*i,i===0?clay:'#cfdbd6')+tx(27,156-19*i,'10'+['⁻¹','⁰','¹','²','³','⁴','⁵','⁶'][i+1],i===0?clay:grey,14);
 for(let i=2;i<=120;i++)path+=(i===2?'M':'L')+x(i)+' '+y(i)+' ';
 for(let j of [2,20,40,60,80,100,120])s+=tx(x(j),197,j);
 el('curve').innerHTML=s+'<path d="'+path+'" fill="none" stroke="'+sea+'" stroke-width="3"/>'+ln(x(k),y(k),x(k),175,clay)+dot(x(k),y(k),5.5,clay)+tx(166,18,'最低阶数 / 轮数',sea)+tx(589,197,'k');
 el('width').textContent='在达到 '+k+' 个不同中心之前，式 (40) 给出的取得次数上界为 '+num(o.B)+'。每个中心加两倍于此的叶子后，较低门槛即使绕路，也不能恰好用完最后的时间。'
}
function compare(h){
 el('time').value=h;el('hours').value=h;
 let L=0n;const H=BigInt(h);
 for(let j=1n;j<=H;j++)L=(j*(j-1n)+2n)*L+2n;
 const u=(H+1n)*L+H*H+H+1n,v=6n*((1n<<H)-1n)+3n*H;
 el('old').innerHTML='第十八稿的统一上界<strong id="oldnum">'+num(u)+'</strong>';
 el('new').innerHTML='第十九稿的统一上界<strong id="newnum">'+num(v)+'</strong>';
 const low=Math.max(2*h,h>=5&&h%2===1?5*(h-1)/2:0,h>=4?14:0,h>=9?30:0);
 el('lb').textContent=h===1?'末轮已有精确结论，最小统一阶数为 2。':'合并匹配、五环和短时域三树构造，当前轮数下至少需要 '+low+' 阶。本页只列出已证区间。'
}
q('[data-panel]').forEach(b=>b.onclick=()=>{q('[data-panel]').forEach(t=>{el(t.dataset.panel).hidden=t!==b;t.setAttribute('aria-pressed',t===b)})});
q('[data-set]').forEach(b=>b.onclick=()=>choose(+b.dataset.set));
q('[data-depth]').forEach(b=>b.onclick=()=>growth(+b.dataset.depth));
for(let [id,k] of [['low',13],['next',14],['full',23]])el(id).onclick=()=>four(k);
for(let [id,fn] of [['order',four],['depth',growth],['time',compare]])el(id).oninput=e=>fn(+e.target.value);
choose(0);four(13);growth(48);compare(7);q('[data-panel]')[0].click()
</script>
</html>
