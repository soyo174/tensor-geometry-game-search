// Offline tests on all target lists. Run raw.cpp first.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url');
process.chdir(__dirname);
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {chromium}=require(path.join(nm,'playwright'));
const file=path.resolve('少一个点，损失就消失了吗.html');
const reference=fs.readFileSync('ring.csv','utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(',').map(Number));
assert.equal(reference.length,9216);
const dst='tmp/pdfs/';fs.mkdirSync(dst,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 for(const width of [1080,375,320,820]){
  const p=await b.newPage({viewport:{width,height:850},offline:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(!/^(data|file):/.test(r.url()))errors.push(r.url())});
  await p.goto(url.pathToFileURL(file).href);
  const click=async id=>p.locator('#'+id).click();
  const check=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const shots=async s=>p.screenshot({path:dst+'test'+(width>1000?'desktop':width)+s+'.png',fullPage:true});
  const checks=await p.evaluate(rows=>{
   for(const [h,m,pre,a,b] of rows){
     const n=h*3-4,r=Array.from({length:n},(_,i)=>!!(m>>i&1)),e=[!!(m>>n&1),!!(m>>(n+1)&1)];
     const x=values(h,r,e,0),y=values(h,r,e,1);
     if(x.pre!==pre||x.post!==a||y.post!==b||y.pre!==pre)throw Error('CSV '+h+' '+m);
   }
   for(let h=4;h<=17;h++){
     reset(h);
     if(values(h,ring,edge,0).d!==-1)throw Error('full '+h);
     const rects=[];
     for(let i=0;i<ring.length;i++){
       ring[i]=false;if(values(h,ring,edge,0).d!==0)throw Error('gap '+i);ring[i]=true;
       const box=$('n'+i).getBoundingClientRect();
       if(rects.some(r=>Math.hypot(box.x-r.x,box.y-r.y)<box.width-.2))throw Error('overlap');
       rects.push(box);
     }
   }
   reset(5);
   return rows.length;
  },reference);
  const val=async(id,v)=>assert.equal(await p.innerText('#'+id),String(v));
  await check();await val('size',11);await val('delta','−1');await val('pre',5);await shots('');
  await click('one');await val('size',10);await val('pre',4);await val('post',4);
  await click('n3');await val('size',9);await check();
  await click('a');await val('delta','+1');await click('getB');await val('delta','0');
  await click('empty');await val('pre',0);await val('post',0);await click('every');await val('size',13);await val('delta','0');
  await click('next');await val('size',14);await val('delta','−1');
  await p.locator('#h').focus();await p.keyboard.press('End');await val('size',47);await val('pre',17);
  await p.locator('#point').selectOption('16');await click('toggle');await val('delta','0');await val('size',46);await click('toggle');await val('size',47);await click('one');await val('delta','0');await check();if(width>=375)await shots('large');
  await click('prev');await val('pre',16);await click('b');await val('post',16);
  await p.locator('#n0').focus();await p.keyboard.press('Space');await val('delta','+1');
  await click('full');await val('delta','−1');
  for(const e of await p.locator('summary').all()){await e.click();await check()}
  assert.deepEqual(errors,[]);console.log({width,checks,errors});
  await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
