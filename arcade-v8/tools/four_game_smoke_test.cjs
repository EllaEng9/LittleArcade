/* Real browser smoke test; requires installed Playwright Chromium. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),E=require('../games/water-sort/engine.js');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const file=process.argv[2]||path.resolve(__dirname,'../../little-arcade-v8.html');
 await page.goto(pathToFileURL(file).href);assert.equal(await page.locator('.game-link').count(),4);
 const frame=page.frameLocator('#gameFrame');
 for(const [hash,heading] of [['memory','Animal Memory'],['blocks','Block Puzzle'],['water','Water Sort'],['words','Word Connect']]){await page.locator('.game-link[href="#'+hash+'"]').click();await frame.locator('h1').waitFor();assert.match(await frame.locator('h1').innerText(),new RegExp(heading));await frame.getByText('← All games',{exact:true}).click();await page.locator('.game-link').first().waitFor()}
 await page.locator('.game-link[href="#water"]').click();await frame.locator('.bottle').first().waitFor();
 const moves=E.generate('water-level-1',1).solution;
 for(const [a,z] of moves){await frame.locator('.bottle').nth(a).click();await frame.locator('.bottle').nth(z).click();await page.waitForTimeout(300)}
 assert.equal(await frame.locator('#resultTitle').innerText(),'Perfectly sorted!');
 await frame.getByText('← All games',{exact:true}).click();await page.locator('.game-link[href="#words"]').click();await frame.locator('.letter').first().waitFor();
 for(const word of ['CAT','ACT','AT']){for(const c of word){await frame.locator('.letter').filter({hasText:new RegExp('^'+c+'$')}).click()}await frame.locator('#submit').click()}
 assert.equal(await frame.locator('#result h2').innerText(),'Wonderful words!');
 await page.setViewportSize({width:390,height:844});for(const token of ['water','words']){await frame.getByText('← All games',{exact:true}).click();await page.locator('.game-link[href="#'+token+'"]').click();await frame.locator('h1').waitFor();assert.equal(await frame.locator('html').evaluate(el=>el.scrollWidth<=el.ownerDocument.defaultView.innerWidth),true)}
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: four-game navigation, Water Sort victory, Word Connect tap entry, responsive overflow, JS errors');
})().catch(e=>{console.error(e);process.exit(1)});
