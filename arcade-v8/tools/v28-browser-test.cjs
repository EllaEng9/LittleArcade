const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
const base=path.resolve(__dirname,'..'),ids=['island-dash','stunt-truck','fox-adventure','basketball-challenge'];
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--allow-file-access-from-files']});try{
 const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const goto=p=>page.goto(pathToFileURL(path.join(base,p)).href);
 for(const id of ids){
  await goto('games/'+id+'/index.html');await page.waitForFunction(()=>!!window.V28Art);
  const buf=await page.evaluate(()=>document.querySelector('canvas').toDataURL('image/png').split(',')[1]);fs.writeFileSync(path.join(base,'assets',id+'-cover.png'),Buffer.from(buf,'base64'));
  await page.locator('#start').click();await page.waitForTimeout(100);assert.equal(await page.locator('#overlay').isVisible(),false);
  if(id==='basketball-challenge'){await page.getByRole('button',{name:'Shoot',exact:true}).click();await page.waitForTimeout(2200);assert.equal(await page.locator('#stat').textContent(),'1')}
  else if(id==='stunt-truck'){await page.keyboard.down('ArrowRight');await page.waitForTimeout(900);await page.keyboard.up('ArrowRight');assert.ok(Number(await page.locator('#stat').textContent())>9)}
  else{await page.keyboard.press('ArrowRight');await page.keyboard.press('Space');await page.waitForTimeout(350)}
  await page.locator('#pause').click();assert.equal(await page.locator('#overlayTitle').textContent(),'Paused');
  await page.reload();assert.equal(await page.locator('#overlayTitle').textContent(),'Welcome back');
  await page.locator('#start').click();await page.locator('#restart').click();assert.equal(await page.locator('#overlay').isVisible(),false);
  await page.locator('#mode').selectOption('daily');assert.match(await page.locator('#levelLabel').textContent(),/Daily/);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));assert.ok(await page.locator('#start').isVisible());
  await page.locator('#start').click();if(id==='basketball-challenge')await page.getByRole('button',{name:'Shoot',exact:true}).tap().catch(()=>page.getByRole('button',{name:'Shoot',exact:true}).click());
  else await page.locator('[data-control="right"]').click();await page.locator('#pause').click();await page.setViewportSize({width:1280,height:900});
  console.log('PASS',id,'start, action, pause, resume after reload, restart, daily, phone width');
 }
 await goto('index.html');assert.equal(await page.locator('.game-card').count(),40);await page.locator('[data-filter="sports"]').click();assert.equal(await page.locator('.game-card:visible').count(),4);
 await page.locator('[data-filter="all"]').click();await page.locator('#searchGames').fill('fox adventure');assert.equal(await page.locator('.game-card:visible').count(),1);
 await page.locator('[data-favorite="fox-adventure"]').click();assert.equal(await page.locator('[data-favorite="fox-adventure"]').getAttribute('aria-pressed'),'true');
 assert.deepEqual(errors,[]);console.log('PASS 40 cards, sports filter, search, favorites; no uncaught JS errors');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
