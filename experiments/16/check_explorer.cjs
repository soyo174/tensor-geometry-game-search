const path=require('node:path'), fs=require('node:fs'),url=require('node:url'),assert=require('node:assert/strict');
const nm=process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {chromium}=require(path.join(nm,'playwright'));
(async()=>{
 process.chdir(__dirname);fs.mkdirSync('tmp/pdfs',{recursive:true});
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync','--disable-extensions','--no-first-run']});
 try{
 const p=await b.newPage({viewport:{width:1100,height:1070},offline:true});
 let errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())});
 await p.goto(url.pathToFileURL(path.resolve('反先实验.html')).href);
 const get=id=>p.locator('#'+id).innerText();
 console.log(await get('scoreline'));
 assert((await get('scoreline')).includes('最坏保证 2 分'));
 await p.screenshot({path:'tmp/pdfs/explorer.png',fullPage:true});
 await p.locator('[data-mode="0"]').click();
 assert((await get('scoreline')).includes('最坏保证 3 分'));
 await p.locator('#case1').click();assert((await get('scoreline')).includes('当前轨迹 2 分'));
 await p.locator('[data-i="0"][data-y="0"]').click();assert((await get('scoreline')).includes('当前轨迹 3 分'));
 await p.locator('#reset').click();assert((await get('scoreline')).includes('当前轨迹 2 分'));
 await p.locator('#case3').click();assert((await get('why')).includes('无法保证'));
 await p.selectOption('#param1','10');assert((await get('initial')).includes('全过'));
 const checks=await p.evaluate(()=>{
  let n=0;
  for(let [key,w] of Object.entries(data)){
    inputs=key.split(',').map(Number);row=w;manual=[];
    for(sel=0;sel<3;sel++){
      if(w[sel+4]==null||w[sel+4]<0)continue;
      let actual=paint();if(actual!==w[sel+4])throw Error('replay '+key+','+sel);n++
    }
  }
  return n
 });
 assert.equal(checks,4020);
 await p.locator('#case2').click();
 await p.setViewportSize({width:390,height:820});
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=390));
 await p.screenshot({path:'tmp/pdfs/mobile.png',fullPage:true});
 assert.equal(errors.length,0);
 console.log('All worst branches:',checks,'errors',errors)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
