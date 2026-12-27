// Offline interaction tests for the companion HTML. Run after walks.py.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {chromium}=require(path.join(nm,'playwright'));
const file=path.resolve('整段为何恰好多花一轮.html');
const cases=JSON.parse(fs.readFileSync('walks.json','utf8')).filter(x=>x.H<86);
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
  let paths=0,cells=0;
  for(let [i,o] of cases.entries()){
   await click('tab0');await p.locator('#cases button').nth(i).click();
   const n=o.pairs;
   const grid=await p.locator('#grid button').allTextContents();
   assert.deepEqual(grid.map(Number),o.intervals.flat());
   assert.equal(await p.locator('#grid button.odd').count(),1);
   cells+=grid.length;
   await check();
   if(i!==1)await shots(i?'dense':'');
   await click('box1_1');assert.equal(+(await p.innerText('#cost .big')),o.intervals[0][0]);
   await click('all');assert.equal(+(await p.innerText('#cost .big')),o.H-1);
   await click('replay');await check();
   assert.ok(await p.isVisible('#traces'));
   assert.equal(+(await p.inputValue('#gap')),o.first_slowest.gap);
   await click('post');assert.match(await p.innerText('#finish'),/时间用尽/);
   if(!i)await shots('trace');
   await click('back');assert.ok(await p.isEnabled('#next'));await click('next');
   await click('pre');assert.match(await p.innerText('#finish'),/还能点/);
   for(const t of o.walks){
    await p.selectOption('#gap',String(t.gap));paths++;
    assert.equal(await p.locator('#steps tr').count(),t.steps.length);
    assert.equal(await p.innerText('#steps tr:last-child td:nth-child(4)'),String(t.rounds));
    await p.locator('#moves button').first().click();
    assert.match(await p.innerText('#stepcount'),/^已取得 1 /);
    await check();
   }
   await click('worst');assert.equal(+(await p.inputValue('#gap')),o.first_slowest.gap);
   await click('tab2');await check();
   for(const [id,j] of [['at',o.rank],['before',o.rank-1],['twice',2*o.H]]){
    await click(id);assert.equal(+(await p.innerText('#j')),j);
    assert.equal(await p.innerText('#result'),j<o.rank?'甲有严格主动权':'双方均无严格主动权');
    if(!i&&id==='at')await shots('cut');
   }
  }
  assert.deepEqual(errors,[]);console.log({width,paths,cells,errors});
  await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
