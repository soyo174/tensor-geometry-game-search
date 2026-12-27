// 对照按完整 3,200 点图生成的 65 条独立记录，另查按钮和小屏排版。
const path=require('node:path'),url=require('node:url'),fs=require('node:fs'),assert=require('node:assert/strict');
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {chromium}=require(path.join(nm,'playwright'));
(async()=>{
  const rows=JSON.parse(fs.readFileSync(path.join(__dirname,'traces86.json'),'utf8')).traces;
  assert.equal(rows.length,65);
  const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--disable-extensions']});
  try{
    for (const width of [1024,375]){
      const p=await browser.newPage({offline:true,viewport:{width,height:910}});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
      await p.goto(url.pathToFileURL(path.resolve(__dirname,'森林中的65个空隙.html')).href);
      const get=s=>p.textContent('#'+s),bad=s=>p.locator('#'+s).evaluate(n=>n.classList.contains('warn'));
      const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await fit();
      assert.match(await get('level'),/172/);
      await p.click('#at');assert.ok(await bad('cut'));assert.match(await get('cut'),/双方均无/);
      await p.click('#before');assert.ok(!await bad('cut'));await p.click('#twice');
      await p.click('#hard');assert.match(await get('spent'),/85/);await p.click('#less');assert.ok(await bad('result'));
      await p.click('#undo');assert.match(await get('spent'),/72/);await p.click('#right');assert.equal(await get('bounds'),'64');await fit();
      const trials=await p.evaluate(()=>Array.from(document.querySelectorAll('#dots button'),e=>{
        e.click();const u=document.getElementById('result');
        return {g:+document.getElementById('bounds').textContent,loss:u.classList.contains('warn'),
          t:[...document.querySelectorAll('#steps div')].map(b=>['U'+b.querySelector('b').textContent,...b.querySelector('small').textContent.match(/\d+/g).map(Number)])};
      }));
      for(const [j,a] of trials.entries()){
        assert.equal(a.g,j);assert.equal(a.loss,j===63);assert.deepEqual(a.t,rows[j].moves);
      }
      await p.click('#full');await p.click('#reset');await p.click('#left');assert.match(await get('bounds'),/31/);
      await fit();assert.deepEqual(errors,[]);
      fs.mkdirSync(path.resolve(__dirname,'tmp'),{recursive:true});
      await p.click('#hard');await p.screenshot({path:path.resolve(__dirname,'tmp/width'+width+'.png'),fullPage:true});
      console.log('65 complete traces passed at width',width);await p.close()
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
