// Offline interaction tests for the companion HTML. Run after subsets3.cpp.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {chromium}=require(path.join(nm,'playwright'));
const file=path.resolve('多等一轮能省几个目标.html');
const reference=[0,1,2].flatMap(e=>fs.readFileSync('subsets3-'+e+'.csv','utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(',').map(Number)));
assert.equal(reference.length,192);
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
   for(const [e,m,d,t] of rows){
    missing.clear();
    for(let j=0;j<6;j++)if(m>>j&1)missing.add(['L','R','w'][j%3]+(1+(j>=3?1:0)));
    $('leaf').value=5-e;read();
    const z=report(3,e,missing);
    if(z.at!==t||z.damage!==d||z.mask!==m||!$('check').textContent.includes(t+' 轮，两者一致'))throw Error('CSV mismatch '+[e,m,d,t]);
   }
   init();return rows.length;
  },reference);
  const val=async(id,v)=>assert.equal(await p.innerText('#'+id),v);
  const h=async value=>p.evaluate(n=>{const el=document.querySelector('#h');el.value=n;el.dispatchEvent(new Event('input'))},value);
  await check();await val('first','17 轮');await shots('');
  await click('one');await val('count','9 / 12');await val('status','可以达标');
  await click('two');await val('count','10 / 12');await val('status','差 1 轮');
  await click('nu1');await val('first','∞');await val('status','无法达标');
  await p.locator('#nu1').focus();await p.keyboard.press('Space');await val('first','18 轮');
  for(let k=2;k<=5;k++){
   await p.selectOption('#k',String(k));await click('one');
   for(let e=0;e<3;e++){
    await p.selectOption('#leaf',String(5-e));await check();
    const base=5*k+1-e;
    await val('first',(base+1)+' 轮');
    await h(base-1);await val('status','差 2 轮');
    await h(base+k);await val('status','可以达标');
    await val('count',(5*k-6)+' / '+(5*k-3));
    assert.equal(await p.locator('#two').isDisabled(),k===2);
    assert.equal(await p.locator('#board button').count(),6*k-4);
    assert.equal(await p.locator('#rows .active td').last().innerText(),String(2*k));
   }
   await shots('k'+k);
  }
  await click('restore');await click('all');await val('first','16 轮');await val('count','12 / 12');
  assert.deepEqual(errors,[]);console.log({width,checks,errors});
  await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
