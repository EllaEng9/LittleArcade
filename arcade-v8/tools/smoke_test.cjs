// Optional developer test: run from a Node environment with Playwright and Chromium.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 const file=process.argv[2]||path.resolve(__dirname,'../games/memory-match/index.html');
 await page.goto(pathToFileURL(file).href);
 const cards=page.locator('.card');
 const stats=async id=>page.locator('#'+id).innerText();
 const choose=async name=>page.locator('[data-mode="'+name+'"]').click();
 const deck=async()=>cards.locator('img').evaluateAll(imgs=>imgs.map(i=>i.src));
 const matchAll=async()=>{const d=await deck();for(let i=0;i<d.length;i++){if(await cards.nth(i).isDisabled())continue;const j=d.findIndex((x,k)=>k!==i&&x===d[i]);await cards.nth(i).click();await cards.nth(j).click()}};
 const wrong=async()=>{const d=await deck();await cards.nth(0).click();await cards.nth(d.findIndex(x=>x!==d[0])).click()};
 assert.equal(await cards.count(),16);
 await page.screenshot({path:'/tmp/memory-desktop.png',fullPage:true});
 // Restart during pending mismatch: old callback must not mutate the new first card.
 await wrong();await page.locator('#restartBtn').click();await cards.nth(0).click();await page.waitForTimeout(900);assert.equal(await page.locator('.card.open').count(),1);assert.match(await stats('status'),/twin/);
 await page.locator('#restartBtn').click();await matchAll();assert.equal(await stats('pairs'),'8/8');assert.match(await stats('resultTitle'),/Beautiful/);assert.equal(await stats('wins'),'1 wins');assert.ok(Number(await stats('wallet'))>0);
 await page.reload();assert.equal(await stats('wins'),'1 wins');assert.notEqual(await stats('best'),'—');
 // Daily deterministic shuffle, no hints, reward only once.
 await choose('daily');const daily=await deck();assert.ok(await page.locator('#hintBtn').isDisabled());await matchAll();const coins=await stats('wallet');await page.locator('#restartBtn').click();assert.deepEqual(await deck(),daily);await matchAll();assert.equal(await stats('wallet'),coins);
 // Adventure unlocks the next level and awards stars.
 await choose('adventure');assert.equal(await cards.count(),6);await matchAll();assert.equal(await stats('totalStars'),'3 / 30 stars');await page.locator('#nextBtn').click();assert.equal(await cards.count(),12);
 // Flash: preview cancellation does not touch replacement board.
 await choose('flash');await page.locator('#flashStart').click();assert.equal(await page.locator('.card.open').count(),16);await choose('classic');await cards.nth(0).click();await page.waitForTimeout(5200);assert.equal(await page.locator('.card.open').count(),1);
 // Hint: first is free, paid second consumes eight coins.
 await page.locator('#restartBtn').click();let before=Number(await stats('wallet'));await page.locator('#hintBtn').click();await page.waitForTimeout(1300);assert.equal(Number(await stats('wallet')),before);await page.locator('#hintBtn').click();await page.waitForTimeout(1300);assert.equal(Number(await stats('wallet')),before-8);
 // Survival failure on mini board.
 await choose('survival');await page.locator('#difficulty button').first().click();for(let i=0;i<3;i++){await wrong();await page.waitForTimeout(850)}assert.equal(await stats('resultTitle'),'Out of hearts!');
 // Time attack expiry using browser virtual clock.
 await choose('time');await page.clock.install();await cards.first().click();await page.clock.fastForward(31000);assert.equal(await stats('resultTitle'),'Time is up!');
 await page.clock.resume();
 // Mobile and expert board check.
 await choose('classic');await page.locator('#difficulty button').last().click();assert.equal(await cards.count(),36);
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'/tmp/memory-mobile.png',fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(errors,[]);
 console.log('PASS: initial board, restart race, win, persistence, daily repeat, adventure unlock, flash cancellation, hint costs, survival, time attack, mobile overflow, JS errors.');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
