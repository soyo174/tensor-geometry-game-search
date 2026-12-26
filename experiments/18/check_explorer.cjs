const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {chromium}=require(path.join(nm,'playwright'));
(async()=>{
 const issues=[];fs.mkdirSync('tmp/pdfs',{recursive:true});
 const browser=await chromium.launch({channel:'msedge',headless:true,timeout:23000,args:['--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--disable-extensions']});
 try{
  const p=await browser.newPage({viewport:{width:1060,height:1040},offline:true});p.setDefaultTimeout(7500);
  p.on('pageerror',e=>issues.push(e.message));p.on('request',r=>{if(r.url().startsWith('http'))issues.push(r.url())});
  await p.goto(url.pathToFileURL(path.resolve('阶数与反先实验.html')).href);
  const screen=async name=>{await p.screenshot({path:'tmp/pdfs/'+name+'.png',fullPage:true});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth))};
  assert.equal(await p.textContent('#sign'),'甲严格主动');
  await p.click('#next');assert.equal(await p.textContent('#sign'),'双方均无严格主动权');
  await screen('desktop');
  for(let m of ['2','3']){
   await p.selectOption('#m',m);
   const labels=await p.evaluate(()=>Array.from({length:+document.getElementById('k').max},(_,i)=>{cycle(i+1);return document.getElementById('sign').textContent}));
   assert.deepEqual(labels,labels.map((_,i)=>i+1<5*Number(m)?'甲严格主动':'双方均无严格主动权'));
  }
  assert.deepEqual(await p.locator('#tb tr:first-child td').allTextContents(),['独立边','2','98,302','32,767','15']);
  await p.click('button[data-panel="match"]');
  assert.deepEqual(await p.locator('#matchStats b').allTextContents(),['16','-1','2']);
  assert.match(await p.textContent('#rank'),/255/);
  await p.setViewportSize({width:390,height:840});
  await screen('mobilematch');
  await p.click('button[data-panel="prep"]');
  assert.deepEqual(await p.locator('#ps b').allTextContents(),['1','1','2']);
  await p.click('#long');assert.deepEqual(await p.locator('#ps b').allTextContents(),['1','1','0']);
  await p.click('#reuse');assert.match(await p.textContent('#net'),/净增 0/);
  await screen('mobileprep');await p.click('button[data-panel="cycle"]');await screen('mobilecycle');
  assert.deepEqual(issues,[]);console.log('All interactions pass in offline mode.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
