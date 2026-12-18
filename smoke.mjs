import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
const p=await browser.newPage()
const errors=[]
p.on('pageerror',e=>errors.push(e))
p.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
const text=s=>p.locator(s).innerText()
async function check(){
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
}
async function press(id){
 await p.focus('#'+id)
 await p.keyboard.press('Enter')
 assert.equal(await p.evaluate(()=>document.activeElement.id),id)
 await check()
}
for(const width of [1280,320,390]){
 await p.setViewportSize({width,height:920})
 for(const lang of ['zh','en']){
 await p.goto(new URL('./dist/GroundingLab.html?lang='+lang,import.meta.url).href)
 await check()
 if(process.env.GL_SCREENSHOT&&width===1280&&lang==='zh')await p.screenshot({path:process.env.GL_SCREENSHOT})
 await press('next');await press('next')
 await p.click('#inspect')
 assert.equal(await p.locator('.segments .unparsed').count(),12)
 assert.equal(await p.locator('.segments .parsed').count(),13)
 await p.reload()
 await press('cell1')
 assert.match(await text('.split'),/12[\s\S]*13/)
 assert.match(await text('.ci'),/2.78%/)
 await press('inkling')
 assert.match(await text('.ci'),/3.29%/)
 for(const id of ['ops','sched','long','all','qwen','cell0','cell2','cell3','b1','swap','change'])await press(id)
 assert.match(await text('aside'),/9\/9/)
 assert.match(await text('.row.lit'),/87.5%/)
 for(const id of ['A1','A2','A3','A4','B1','B2','B3','B4','full'])await press(id)
 assert.match(await text('.row.lit'),/0%/)
 assert.equal(await p.locator('.tiles button').count(),8)
 await press('missing')
 assert.equal(await p.locator('.flip').count(),10)
 assert.equal(await p.locator('.steady').count(),6)
 await p.click('#inspect')
 await press('pair-B4-5')
 await p.reload()
 await check()
 assert.match(await text('.pairs p:last-child'),/B4 · W′/)
 assert.match(await text('.panels section:first-child'),/B4 \/ 6/)
 await press('pair-A1-3')
 assert.match(await text('.pairs p:last-child'),/A1 · W　/)
 await press('lang');await press('reg')
 }
}
for(const width of [320,390,1024,1280]){
 await p.setViewportSize({width,height:900})
 for(const lang of ['en','zh']){
  await p.goto(new URL('./dist/series/index.html?lang='+lang,import.meta.url).href)
  await check()
  assert.equal(await p.locator('article').count(),3)
  assert.equal(await p.locator('.actions a').count(),6)
  for(const hash of ['#serial','#bin']){
   assert.equal(await p.locator('a[href="/webdaq/?lang='+lang+hash+'"]').count(),1)
  }
  for(const video of await p.locator('video').all()){
   await video.evaluate(async v=>{await v.play();v.pause()})
   assert.equal(await video.evaluate(v=>v.duration),10)
  }
  if(width===1280&&lang==='en'&&process.env.SERIES_SCREENSHOT)await p.screenshot({path:process.env.SERIES_SCREENSHOT})
 }
}
assert.deepEqual(errors,[])
console.log('OK')
}finally{await browser.close()}

