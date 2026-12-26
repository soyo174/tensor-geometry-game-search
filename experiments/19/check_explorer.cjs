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
  await p.goto(url.pathToFileURL(path.resolve('联合检验阶数实验.html')).href);
  const screen=async name=>{await p.screenshot({path:'tmp/pdfs/'+name+'.png',fullPage:true});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth))};
  const results=await p.evaluate(()=>Array.from({length:23},(_,i)=>{four(i+1);return el('result').textContent}));
  assert.deepEqual(results,results.map((_,i)=>i<13?'甲有严格主动权':'双方均无严格主动权'));
  await p.click('#next');assert.equal(await p.textContent('#stats b'),'3');
  await p.click('button[data-set="2"]');assert.match(await p.textContent('#goal'),/A、C/);
  await screen('desk');
  await p.click('#full');assert.deepEqual(await p.locator('#stats b').allTextContents(),['764','6,291,073','2,096,770']);
  await p.click('button[data-panel="growth"]');
  const v=await p.evaluate(()=>Array.from({length:119},(_,i)=>{let {B,H,N}=params(i+2);return [B,H,N].map(String)}));
  const py=JSON.parse(fs.readFileSync('paths.json')).parameters;
  const raw=fs.readFileSync('paths.json','utf8').split('"parameters":')[1];
  assert.equal(v.length,py.length);
  const exact=Array.from(raw.matchAll(/"(?:B|H|order)": (\d+)/g),x=>x[1]);
  assert.deepEqual(v.flat(),exact);
  await p.click('button[data-depth="64"]');assert.match(await p.textContent('#ratio'),/169.04/);
  await screen('growth');await p.setViewportSize({width:390,height:844});
  await p.click('button[data-depth="100"]');await screen('gphone');
  await p.click('button[data-panel="compare"]');
  assert.equal(await p.textContent('#newnum'),'783');assert.equal(await p.textContent('#oldnum'),'285,002,505');
  await p.evaluate(()=>compare(40));await screen('cphone');
  await p.click('button[data-panel="four"]');await p.click('#low');await screen('phone');
  assert.deepEqual(issues,[]);console.log('All interactive views and all 119 parameter rows passed offline.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
