// Offline interaction tests for the companion HTML. Run after examples.cpp.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {chromium}=require(path.join(nm,'playwright'));
const file=path.resolve('最后一分还能拿到吗.html');
const reference=fs.readFileSync('examples.csv','utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(','));
assert.equal(reference.length,1024);
const dst='tmp/pdfs/';fs.mkdirSync(dst,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 for(const width of [1080,375]){
  const p=await b.newPage({viewport:{width,height:850},offline:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(!/^(data|file):/.test(r.url()))errors.push(r.url())});
  await p.goto(url.pathToFileURL(file).href);
  const click=async id=>p.locator('#'+id).click();
  const check=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const shots=async s=>p.screenshot({path:dst+'test'+(width>500?'desktop':'phone')+s+'.png',fullPage:true});
  const checks=await p.evaluate(rows=>{
   const gs=cases.map(makeGraph);
   for(const [i,l,a,t,h,v,p] of rows){
    const g=gs[i],z=compute(g,+t,+h);
    if(g.labels!==l||g.A!==+a||z.v!==+v||z.p!==+p||z.f!==+v)throw Error('CSV mismatch '+[l,t,h,z.p,p,z.v,v]);
   }
   return rows.length;
  },reference);
  const val=async(id,v)=>assert.equal(+await p.innerText('#'+id),v);
  const h=async value=>p.evaluate(n=>{const el=document.querySelector('#h');el.value=n;el.dispatchEvent(new Event('input'))},value);
  for(let i=0;i<4;i++){
   await p.locator('#cases button').nth(i).click();
   await check();await val('direct',[3,2,2,3][i]);await val('limit',[3,2,2,3][i]);
   await shots(i?'case'+i:'');
   if(i===0){await click('n32');await val('direct',2);await val('stable',2);await click('n32');await h(3);await val('direct',2)}
   if(i===1){await click('n1');await click('n8');await val('direct',1);await click('n8');await val('direct',1);await click('n1');await val('direct',2)}
   if(i===2)assert.match(await p.innerText('#cap'),/共 3 点/);
   if(i===3)assert.match(await p.innerText('#cap'),/终局 2 分/);
   await h(8);await click('none');await val('formula',0);
   await p.locator('#n1').focus();await p.keyboard.press('Space');
   await val('direct',i>=2?1:0);await click('full');await check();
   await click('reset');await val('steps',[4,2,3,1][i]);
  }
  assert.deepEqual(errors,[]);console.log({width,checks,errors});
  await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
