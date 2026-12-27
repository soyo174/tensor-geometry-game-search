// Offline tests on the main graph and induced subgraphs. Run samples.cpp first.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {chromium}=require(path.join(nm,'playwright'));
const file=path.resolve('少一个点还能保五分吗.html');
const reference=fs.readFileSync('samples.csv','utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(',').map(Number));
assert.equal(reference.length,1349);
const dst='tmp/pdfs/';fs.mkdirSync(dst,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 for(const width of [1080,375,320]){
  const p=await b.newPage({viewport:{width,height:850},offline:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(!/^(data|file):/.test(r.url()))errors.push(r.url())});
  await p.goto(url.pathToFileURL(file).href);
  const click=async id=>p.locator('#'+id).click();
  const check=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const shots=async s=>p.screenshot({path:dst+'test'+(width>500?'desktop':width)+s+'.png',fullPage:true});
  const checks=await p.evaluate(rows=>{
   if(G.reduce((a,g)=>a+cnt(g),0)!==276)throw Error('edges');
   for(const [m,...r] of rows)if(score(m).join()!==r.join())throw Error('CSV mismatch '+[m,r,score(m)]);
   for(let i=0;i<26;i++){
     const [s,t,a,b]=score(ALL^(1<<i));if(s!==3||a!==b||a!==4)throw Error('deletion '+i);
     const box=nodes[i].getBoundingClientRect();
     for(let j=0;j<i;j++){
        const z=nodes[j].getBoundingClientRect();
        if(Math.hypot(z.x-box.x,z.y-box.y)<box.width-1)throw Error('overlap');
     }
   }
   if(score(ALL).join()!=='4,20,4,5,5')throw Error('full');
   if(labels.filter((_,i)=>presets.z1>>i&1).join()!=='C0,C1,V,D0,D1,b0,b1')throw Error('Z');
   if(labels.filter((_,i)=>presets.z2>>i&1).join()!=='B0,B1,c0,c1,v,d0,d1')throw Error('Z2');
   return rows.length;
  },reference);
  const val=async(id,v)=>assert.equal(await p.innerText('#'+id),String(v));
  await check();await val('count',26);await val('loss','损失 1 分');await shots('');
  await click('nU');await val('count',25);await val('loss','没有损失');await shots('U');
  await p.locator('#nU').focus();await p.keyboard.press('Space');await val('v5',5);
  for(const id of ['z1','z2']){await click(id);await val('count',7);await val('v4',4)}
  await click('ring');await val('v5',3);await val('v6',4);await check();await shots('ring');
  await click('one');await val('rank',3);
  await click('none');await val('v5',0);await val('count',0);
  await click('all');await val('count',26);
  for(const e of await p.locator('summary').all()){await e.click();await check()}
  assert.deepEqual(errors,[]);console.log({width,checks,errors});
  await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
