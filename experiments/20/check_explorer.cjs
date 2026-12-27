// 离线检查实验页的阈值、时域变化和窄屏布局。
const path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict');
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {chromium}=require(path.join(nm,'playwright'));
(async()=>{
  const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--disable-extensions']});
  try{
    for (const width of [1000,375]){
      const p=await browser.newPage({offline:true,viewport:{width,height:910}});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
      await p.goto(url.pathToFileURL(path.resolve(__dirname,'森林与树宽三实验.html')).href);
      const get=s=>p.textContent('#'+s),bad=s=>p.locator('#'+s).evaluate(n=>n.classList.contains('bad'));
      const pick=(id,n)=>p.locator('#'+id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input'))},String(n));
      const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await fit();
      assert.equal(await get('linear'),'65,538');assert.equal(await get('exact'),'65,566');
      assert.match(await get('verdict'),/65,565.*甲有/);
      await p.click('#at');assert.ok(await bad('verdict'));assert.match(await get('verdict'),/65,566.*双方均无/);
      await p.click('#before');assert.ok(!await bad('verdict'));
      assert.ok(!await bad('route'));await p.check('#short');assert.ok(await bad('route'));
      await p.click('#giveX');assert.ok(!await bad('route'));
      assert.equal(await get('big'),'62');assert.equal(await get('tiny'),'18');
      await pick('layers',40);await pick('rem',39);await pick('forest',20);
      assert.equal(await get('linear'),'1,024,080');assert.equal(await get('exact'),'1,099,511,627,854');
      assert.equal(await get('big'),'2,097,150');assert.equal(await get('tiny'),'63');await fit();
      await pick('layers',2);assert.equal(await get('linear'),'132');assert.equal(await get('exact'),'6');
      await p.click('#first');assert.equal(await get('linear'),'65,538');
      assert.deepEqual(errors,[]);console.log('offline checks passed at width',width);
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
