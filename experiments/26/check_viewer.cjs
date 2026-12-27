// Offline tests on all target lists. Run all.cpp first.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {chromium}=require(path.join(nm,'playwright'));
const file=path.resolve('再等一轮，十二个目标还要留几个.html');
const reference=fs.readFileSync('all.csv','utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(',').map(Number));
assert.equal(reference.length,4096);
const dst='tmp/pdfs/';fs.mkdirSync(dst,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 for(const width of [1080,375,320,736]){
  const p=await b.newPage({viewport:{width,height:850},offline:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(!/^(data|file):/.test(r.url()))errors.push(r.url())});
  await p.goto(url.pathToFileURL(file).href);
  const click=async id=>p.locator('#'+id).click();
  const check=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const shots=async s=>p.screenshot({path:dst+'test'+(width>500?'desktop':width)+s+'.png',fullPage:true});
  const checks=await p.evaluate(rows=>{
   for(const [m,a,b,...r] of rows){
     if(data[m].join()!==r.join())throw Error('CSV '+m);
     for(let h=0;h<=48;h++){
        let t=2;
        for(const z of [3,4,5])if(r[z]>=0&&r[z]<=h)t=z;
        if(score(m,h)!==t)throw Error('v '+m+' '+h);
     }
   }
   if(fees.reduce((a,v)=>a+v,0)!==84)throw Error('fee');
   for(let i=0;i<14;i++){
     const a=$('n'+i).getBoundingClientRect();
     for(let j=0;j<i;j++){
        const z=$('n'+j).getBoundingClientRect();
        if(a.right>z.left&&a.left<z.right&&a.top<z.bottom&&a.bottom>z.top)throw Error('overlap');
     }
     if(i<12&&score(F^(1<<i),29)!==4)throw Error('deletion '+i);
   }
   return rows.length*49;
  },reference);
  const val=async(id,v)=>assert.equal(await p.innerText('#'+id),String(v));
  await check();await val('count','12 / 12');await val('score',5);await val('least',12);
  if(width!==736)await shots('');
  await click('example');await val('score',4);await val('count','11 / 12');await click('next');await val('score',5);
  await click('m30');await val('count','7 / 12');await val('score',5);await val('least',7);
  await click('m31');await val('count','6 / 12');await val('score',5);await val('least',6);
  await click('zero');await val('score',2);await click('back');await val('score',5);await click('m29');
  await p.locator('#n0').focus();await p.keyboard.press('Space');await val('score',4);
  await click('best');await val('score',5);await check();
  await p.locator('#h').focus();await p.keyboard.press('Home');await val('score',2);await val('least',0);
  await p.keyboard.press('End');await val('score',5);await val('least',6);
  await click('best');await val('count','6 / 12');
  for(const e of await p.locator('summary').all()){await e.click();await check()}
  assert.deepEqual(errors,[]);console.log({width,checks,errors});
  await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
