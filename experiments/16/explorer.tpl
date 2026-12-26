<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'">
<title>反先要付出多少成绩？ · 第十六稿实验</title>
<style>
:root{--sea:#075c57;--muted:#4f6b68;--line:#cddee0;--clay:#983a1b;--paper:#fffefb;--pale:#e7f3ef;--ink:#172e33;font-family:'Microsoft YaHei','PingFang SC',system-ui,sans-serif;color:var(--ink)}
*{box-sizing:border-box}body{margin:0;background:#f3f6f3;font-size:15px;line-height:1.65}main{max-width:1080px;margin:auto;padding:29px 28px}header{display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:600;letter-spacing:.07em;color:var(--sea);border-bottom:1px solid var(--line);padding-bottom:12px}h1,h2{font-family:'Noto Serif SC','SimSun',serif;color:#0e4a45;line-height:1.45}h1{font-size:clamp(25px,3vw,36px);margin:21px 0 6px}h2{font-size:22px;margin:0}p{margin:5px 0 12px;color:var(--muted)}
button,select{font:inherit;color:var(--sea);border:1px solid #adc8c4;border-radius:6px;padding:6px 12px;cursor:pointer;background:var(--paper);font-weight:500}button:hover,button:focus-visible,select:hover{border-color:var(--sea);background:#e2efeb}button[aria-pressed=true]{background:var(--sea);color:#fff;border-color:var(--sea)}button[disabled]{background:#f1f2f0;color:#566866;border-color:#dce5e3;cursor:default}button:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid #ce7644;outline-offset:3px}
.panel{background:var(--paper);border:1px solid var(--line);border-radius:11px;margin-top:17px;padding:19px 23px}.row,.tabs{display:flex;gap:9px;align-items:center;flex-wrap:wrap}.row{justify-content:space-between}.grid{display:grid;grid-template-columns:repeat(5,1fr);gap:16px;margin:14px 0 7px}label{color:var(--muted);font-size:14px}label select{display:block;margin-top:5px;width:100%;padding:6px 11px;font-size:17px;color:var(--ink)}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:16px 0 12px}
.stat{text-align:left;padding:13px 16px;border-radius:9px;display:flex;flex-direction:column;gap:4px}.stat b{display:block;font-size:25px;line-height:1.35}.stat small{font-size:13px}.stat[aria-pressed=true] small{color:#cae8de}.explain{border-left:3px solid var(--clay);background:#f9ede6;padding:8px 13px;margin-top:10px;color:#74331c}#compare{font-size:14px;margin:10px 0 0}.pos,.neg,.flat{border-radius:5px;display:inline-block;font-size:14px;font-weight:600;padding:3px 8px;white-space:nowrap}.pos{background:#dff1eb;color:#03524d}.neg{background:#fbe8df;color:#8a361e}.flat{background:#edf0f0;color:#4e6764}
.scroller{overflow:auto;margin-top:7px}table{width:100%;border-collapse:collapse;text-align:center;white-space:nowrap}th,td{font-size:14px;padding:9px 8px;border-bottom:1px solid #e3eae7}th{font-weight:500;color:var(--muted);background:#f1f5f2}tr.must{background:#f1f9f5}.bar{display:flex;gap:4px;justify-content:center}.bar button{min-width:32px;padding:3px 8px}strong{color:var(--sea)}#path{font-weight:600}details{font-size:14px;color:var(--muted);margin-top:16px}summary{cursor:pointer;font-weight:600;color:var(--sea)}footer{font-size:13px;color:var(--muted);margin-top:16px}#scoreline{margin-top:11px}
@media(max-width:720px){main{padding:14px 12px}.panel{padding:15px 12px}.grid{grid-template-columns:repeat(3,1fr);gap:9px}.stat{padding:9px;font-size:13px}.stat b{font-size:19px}.stat small{font-size:12px}.stats{gap:5px}.tabs button{font-size:13px}header{font-size:11px}h2{font-size:19px}}
@media(max-width:720px){
.scroller{overflow:visible}table,tbody{display:block}thead{display:none}
tr,tr.must{margin:10px 0;border:1px solid var(--line);border-radius:7px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));padding:8px;gap:5px}
td{border:0;padding:0 2px;font-size:14px;align-self:center}
td:first-child{grid-column:1/3;grid-row:1;text-align:left;padding:2px 5px;font-weight:600}
td:first-child:before{content:'轮次　'}
td:nth-child(2){grid-column:3/5;grid-row:1;text-align:right}
td:nth-child(3):before,td:nth-child(4):before,td:nth-child(5):before,td:nth-child(6):before,td:nth-child(7):before,td:nth-child(8):before,td:nth-child(9):before{display:block;color:var(--muted);font-size:12px}
td:nth-child(3):before{content:'余额 / 预留'}td:nth-child(4):before{content:'乙余量'}td:nth-child(5):before{content:'乙提前'}
td:nth-child(5){grid-column:3/5;grid-row:2}
td:nth-child(6):before{content:'甲恢复'}td:nth-child(7):before{content:'下轮预留'}td:nth-child(8):before{content:'晚问配额'}td:nth-child(9):before{content:'得分'}
}
</style></head>
<body><main>
<header><span>博弈决策的张量几何　/　第十六稿</span><span>3,240 个起点</span></header>
<h1>反先要付出多少成绩？</h1>
<p>乙先决定把几次查询提前，甲再选择补救或预留。改变初始条件，比较三种承诺下甲能保证完成的轮数。</p>
<div class="tabs"><button id="case1">第 27 页 · 后手反先</button><button id="case2">第 28 页 · 五轮反例</button><button id="case3">增加记忆后的脱险</button></div>
<section class="panel"><div class="row"><h2>初始局面</h2><span id="initial"></span></div><div class="grid" id="picks"></div>
<div class="stats" id="cards" aria-label="选取一份可执行的策略"></div>
<div id="why" class="explain" aria-live="polite"></div><p id="compare"></p></section>
<section class="panel"><div class="row"><h2 id="path">策略回放</h2><button id="reset">恢复最坏分支</button></div>
<p>逐轮点击乙的提前次数，甲按同一份策略回应。浅绿底为承诺兑现轮，改动较早选择后，后续默认取最坏分支。</p>
<div class="scroller"><table><thead><tr><th>轮次</th><th>轮首检验</th><th>甲余额 / 预留</th><th>乙余量</th><th>乙提前</th><th>甲恢复</th><th>下轮预留</th><th>晚问配额</th><th>得分</th></tr></thead><tbody id="trace"></tbody></table></div>
<div class="row" id="scoreline" aria-live="polite"></div>
<details><summary>读取规则与判定口径</summary>
<p>每轮展示三个取值为 1 至 6 的坐标及指令。先准确报告指定值，改写记忆后再报告任何一个真实的坐标和值。两次查询中，允许晚问 0、1、2 次的最小峰值编号数分别为 10、8、6。容量达到对应门槛得 1 分。</p>
<p>乙可免费提前 0 或 1 次，提前 2 次消耗一次加强机会。甲可用已有预留恢复晚问，不足部分按单价支付，每为下一轮预留一次花 1 点。旧预留过期作废。初始没有预留。</p>
<p>甲主动表示本轮有成功与失败两种可能，且甲能应对全部压力。乙主动表示对时机敏感且乙能阻止甲的保证。全过或全败时不计主动权。反先只对乙主动的起点计算，须从第 1 轮起连续保证甲主动并得分。当前轮编号为 0。</p>
<p>本页采用随稿求解器生成的离线策略。每份策略的起点保证都经过预算逆推复算，对手分支逐项回放核验。相同得分的甲方响应优先选择本轮得分，再依次选恢复较少、预留较少的行动。回放遇到乙方多条同样不利的分支时优先采用较大的提前次数。</p></details>
</section><footer>各起点为有限模型的确定性计算。保证分数涵盖所有合法对手选择，当前轨迹分数只描述所选的一条分支。</footer>
</main>
<script>
const [data,nodes]=___DATA___;
const el=id=>document.getElementById(id), ranges=[['临时单价 c',2,4],['记忆编号 K',5,10],['总轮数 H',3,7],['甲资源 A',0,8],['乙加强机会 B',0,3]];
const modes=['只求总成绩','反先一轮','反先并守两轮'];
let inputs=[],sel=0,manual=[],row;
ranges.forEach(([label,lo,hi],i)=>{
 const l=document.createElement('label');l.append(label);let s=document.createElement('select');
 s.id='param'+i;for(let j=lo;j<=hi;j++)s.add(new Option(j,j));l.append(s);el('picks').append(l);
 s.onchange=()=>show()
});
const sig=(v,k)=>v?'<span class="'+(v>0?'pos':'neg')+'">'+(v>0?'甲主动':'乙主动')+'</span>':'<span class="flat">'+(k<6?'全败':'全过')+'</span>';
function loadSet(vals,s){
 sel=s;
 vals.forEach((v,i)=>el('param'+i).value=v);
 show()
}
function show(){
 inputs=ranges.map((_,i)=>+el('param'+i).value);
 row=data[inputs.join(',')];
 let [sg,now,one,two,opt,r1,r2]=row;
 let [c,k,H,A,B]=inputs;
 if(row[4+sel]===null||row[4+sel]<0)sel=0;
 el('initial').innerHTML='第 0 轮　'+sig(sg,k);
 el('cards').innerHTML=modes.map((name,i)=>{
  const v=row[4+i],locked=v===null||v<0;
  let extra=i?(v===null?'起点并非乙主动':v<0?'没有合格策略':opt===v?'不损失成绩':'少保 '+(opt-v)+' 分'):'无反先约束';
  return '<button class="stat" data-mode="'+i+'" aria-pressed="'+(i===sel)+'" '+(locked?'disabled':'')+'>'+name+'<b>'+(v===null?'不适用':v<0?'不可行':v+' / '+H+' 分')+'</b><small>'+extra+'</small></button>'
 }).join('');
 el('compare').textContent='固定规则的最坏得分　只补救 '+now+' 分　·　预留一次 '+one+' 分　·　预留两次 '+two+' 分';
 const msg=sg===0?(k<6?'没有一种排程能达标。':'所有可达排程都能达标，时机已经不影响结果。'):sg===1?'甲虽然是后手，当前已能应对全部压力。':r2>=0?(opt>r2?'能从下轮起连续掌握两轮主动权，保证成绩会从 '+opt+' 分降到 '+r2+' 分。':'存在一份最优策略，可以从下一轮起连续两轮保持主动。'):r1>=0?'能保证下一轮反先，无法保证连守两轮。':'从下一轮开始，连一轮严格反先也无法保证。';
 el('why').textContent=msg;manual=[];paint();
}
function paint(){
 let [c,k,H,A,B]=inputs,z=0,d=sel?1:0,r=sel,total=0,html='';
 for(let i=0;i<H;i++){
  let [s,active,opts]=nodes[[c,k,H-i,A,B,z,d,r].join(',')];
  let def=opts.reduce((v,w,j)=>w[2]<=opts[v][2]?j:v,0);
  let y=manual[i]??def;
  const [x,u]=opts[y],t=2-y+x,w=Number(k>=[10,8,6][t]);
  const group=opts.map((_,j)=>'<button aria-label="第 '+i+' 轮提前 '+j+' 次" data-i="'+i+'" data-y="'+j+'" aria-pressed="'+(j===y)+'">'+j+'</button>').join('');
  html+='<tr class="'+(active?'must':'')+'"><td>'+i+(active?' · 兑现':'')+'</td><td>'+sig(s,k)+'</td><td>'+A+' / '+z+'</td><td>'+B+'</td><td><div class="bar">'+group+'</div></td><td>'+x+'</td><td>'+u+'</td><td>'+t+'</td><td><b>'+w+'</b></td></tr>';
  total+=w;A-=c*Math.max(0,x-z)+u;B-=Number(y===2);z=u;r-=active;d=r?(active?-1:d-1):0;
 }
 el('path').textContent='策略回放 · '+modes[sel];el('trace').innerHTML=html;
 el('scoreline').innerHTML='<strong>当前轨迹 '+total+' 分　/　最坏保证 '+row[4+sel]+' 分</strong><span>结束时甲剩 '+A+' 点，乙剩 '+B+' 次加强</span>';
 return total
}
el('cards').onclick=e=>{let b=e.target.closest('button');if(b&&!b.disabled){sel=+b.dataset.mode;show()}};
el('trace').onclick=e=>{let b=e.target.closest('button');if(b){let i=+b.dataset.i;manual=manual.slice(0,i);manual[i]=+b.dataset.y;paint()}};
el('reset').onclick=()=>{manual=[];paint()};
el('case1').onclick=()=>loadSet([3,6,3,4,2],2);
el('case2').onclick=()=>loadSet([3,6,5,4,1],2);
el('case3').onclick=()=>loadSet([3,8,3,2,1],0);
el('case2').click()
</script></body></html>
