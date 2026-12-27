// Run the actual local demonstration on four browser widths, offline.
const path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require(path.join(process.env.NODE_DEPS||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'),'playwright'));
process.chdir(__dirname);require('node:fs').mkdirSync('tmp/pdfs',{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--disable-sync','--no-first-run','--disable-extensions']});
 const p=await b.newPage({offline:true}),issues=[];
 p.on('pageerror',e=>issues.push(e.message));p.on('request',r=>{if(r.url().startsWith('http'))issues.push(r.url())});
 try{
  await p.goto(url.pathToFileURL(path.resolve('等得起这一分吗.html')).href);
  const selector='[data-i="2"]';
  for(let width of [360,455,764,1160]){
   await p.setViewportSize({width,height:900});
   for(let i=0;i<5;i++){
    await p.click('[data-set="'+i+'"]');
    let stat=await p.evaluate(()=>[sol.t,sol.c,sol.m,document.documentElement.scrollWidth]);
    if(!i)assert.deepEqual(stat.slice(0,3),[3,1,1]);
    if(i===1)assert.deepEqual(stat.slice(0,3),[4,1,1]);
    if(i===2)assert.deepEqual(stat.slice(0,3),[4,3,3]);
    assert.equal(stat[1],stat[2]);assert(stat[3]<=width);
    await p.click('#dual');await p.click('[data-h="2"]');
    await p.click(selector);await p.locator(selector).press('Enter');
    await p.selectOption('#mode','hold');await p.click(selector);await p.click('#restore');
    if(i==0&&[360,1160].includes(width))await p.screenshot({path:'tmp/pdfs/view'+width+'.png',fullPage:true});
   }
  }
  let stats=await p.evaluate(()=>{
   let cases=0,time=0;
   for(let i=0;i<5;i++){
    choose(i);
    for(let s=0;s<g.count;s++){
     S=s;let result=solve();
     for(let j=0;j<=12;j++){
      if(result.p[j]>result.v[j]||(j&&result.v[j]>result.p[j-1]+1))throw Error('clock mismatch');
      time++;
     }cases++;
    }
   }return {cases,time};
  });
  console.log(JSON.stringify({widths:4,...stats,issues}));assert.deepEqual(issues,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
