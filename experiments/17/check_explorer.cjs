const fs=require('node:fs'), path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict'),vm=require('node:vm');
process.chdir(__dirname);
const source=fs.readFileSync('形变实验.html','utf8').match(/<script id="solver">([\s\S]*?)<\/script>/)[1];
const arena=vm.runInNewContext(source+'\narena',Object.create(null));
const csv=fs.readFileSync('games.csv','utf8').trim().split(/\r?\n/).slice(1);
let seen=new Set(),last='',g;
for (const line of csv){
  const [n,code,a,...tail]=line.split(',').map(v=>v===''?null:Number(v));
  const key=n+':'+code;
  if(last!==key){last=key;g=arena(n,code)}
  const id=key+':'+a;
  assert(!seen.has(id));seen.add(id);
  const result=[0,1,2,3].map(r=>g.prepare(a,r)?.cost??null);
  for(let h=1;h<=4;h++)result.push(...g.directions(a,h));
  assert.deepEqual(result,tail,id);
}
assert.equal(seen.size,33856);
console.log('All '+seen.size+' starts, 135424 deadlines and 406272 signs agree with the CSV.');
if(!process.argv.includes('--browser'))process.exit();
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {chromium}=require(path.join(nm,'playwright'));
(async()=>{
  fs.mkdirSync('tmp/pdfs',{recursive:true});
  const b=await chromium.launch({channel:'msedge',headless:true,timeout:20000,args:['--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--disable-extensions']});
  try {
    const p=await b.newPage({viewport:{width:1150,height:1280},offline:true});p.setDefaultTimeout(6500);
    const issues=[];p.on('pageerror',e=>issues.push(e.message));p.on('request',r=>{if(r.url().startsWith('http'))issues.push(r.url())});
    await p.goto(url.pathToFileURL(path.resolve('形变实验.html')).href);
    const signs=()=>p.locator('#signs b').allTextContents();
    assert.deepEqual(await signs(),['甲主动','甲主动','均无']);
    assert.equal(await p.locator('#fees tr').count(),7);
    assert.equal(await p.locator('#fees tr.q').count(),1);
    assert(await p.locator('#graph button').evaluateAll(v=>v.every(el=>getComputedStyle(el).color!==getComputedStyle(el).backgroundColor)));
    await p.screenshot({path:'tmp/pdfs/choice.png',fullPage:true});
    await p.selectOption('#branch','1');
    assert.equal(await p.locator('#fees tr.q').count(),0);
    await p.selectOption('#branch','2');
    await p.check('#changes');
    assert.match(await p.textContent('#fees'),/全部|所有费用/);
    await p.click('button[data-preset="1"]');
    assert.deepEqual(await p.locator('#prep b').allTextContents(),['2 轮','4 轮','5 轮']);
    await p.setViewportSize({width:390,height:826});
    await p.screenshot({path:'tmp/pdfs/mobile.png'});
    await p.click('button[data-preset="2"]');
    assert.deepEqual(await p.locator('#prep b').allTextContents(),['1 轮','1 轮','2 轮']);
    await p.click('button[data-preset="3"]');
    assert.deepEqual(await p.locator('#prep b').allTextContents(),['1 轮','4 轮','无法保证']);
    await p.click('#graph button:first-of-type');await p.click('#edgebar button:first-of-type');await p.selectOption('#h','1');
    for(const n of ['3','5','4']) {
      await p.selectOption('#n',n);
      assert.equal(await p.locator('#fees tr').count(),(1<<Number(n))-1);
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
    }
    assert.deepEqual(issues,[]);console.log('Offline explorer tests passed.');
  } finally { await b.close() }
})().catch(e=>{console.error(e);process.exitCode=1});
