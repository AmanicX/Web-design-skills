// Only the bundled, synthetic localhost site may be used for these mutations.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {chromium} from 'playwright'
const origin='http://127.0.0.1:8173'
const matrix=JSON.parse(fs.readFileSync('skills/web-craft/assets/matrix.json','utf8'))
const browser=await chromium.launch({chromiumSandbox:true})
let blocked=false
async function page(opts={}){
  const p=await browser.newPage({viewport:{width:320,height:568},serviceWorkers:'block',...opts})
  await p.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort())
  p.setDefaultTimeout(5000)
  return p
}
const display=async(p,route='index.html')=>{
  await p.goto(origin+'/'+route)
  assert.match(await p.title(),/Crease Works|دراسة الورق/)
}
const ticks=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
try{
  console.log('Chromium',browser.version())
  const p=await page()
  for(const route of ['index.html','stress.html','story.html','glass.html','scene.html?test=disabled']){
    await display(p,route)
    for(const [width,height] of [...matrix,[767,640],[769,640],[568,320],[911,650]]){
      await p.setViewportSize({width,height})
      await ticks(p)
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' overflow '+width)
    }
  }
  console.log('PASS',5*(matrix.length+4),'geometry sweeps')
  await p.setViewportSize({width:320,height:300})
  await display(p)
  await p.keyboard.press('Tab')
  assert.equal(await p.locator('.skip').evaluate(e=>e===document.activeElement),true)
  await p.locator('#toggle').focus()
  await p.keyboard.press('Enter')
  const b=await p.locator('#links').boundingBox()
  assert.ok(b.x>=0 && b.x+b.width<=320 && b.y+b.height<=300.5)
  await p.keyboard.press('Escape')
  assert.equal(await p.evaluate(()=>document.activeElement.id),'toggle')
  await p.locator('#toggle').evaluate(button=>{
    for(let i=0;i<13;i++)button.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}))
  })
  assert.equal(await p.locator('#links').isVisible(),true)
  // The open panel covers the heading in the short viewport. Use the outer gutter.
  await p.mouse.click(4,120)
  assert.equal(await p.locator('#links').isVisible(),false)
  await p.locator('.tabs a').first().evaluate(a=>a.textContent='Zusammengehörigkeitskennzeichnung')
  await p.locator('#tab-keel').focus()
  for(const key of ['End','Home','ArrowRight','ArrowRight'])await p.keyboard.press(key)
  assert.equal(await p.locator('[role=tab][aria-selected=true]').getAttribute('aria-controls'),'point')
  assert.equal(await p.locator('#point').isVisible(),true)
  assert.equal(await p.evaluate(()=>document.activeElement.id),'tab-point')
  await p.locator('#width').fill('999')
  await p.locator('form button').click()
  assert.equal(await p.locator('output').textContent(),'')
  await p.locator('#width').fill('210')
  await p.locator('form button').click()
  assert.match(await p.locator('output').textContent(),/105 mm/)
  console.log('PASS skip, short menu, rapid re-entry, keyboard tabs, validation and result')
  await p.close()
  const touch=await page({hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:2})
  await display(touch)
  await touch.tap('#toggle')
  assert.equal(await touch.evaluate(()=>document.getAnimations().length),0)
  assert.equal(await touch.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'auto')
  await touch.tap('#links a[href="story.html"]')
  await touch.waitForURL('**/story.html')
  assert.equal(await touch.locator('.meter').isVisible(),false)
  await touch.goBack()
  assert.equal(await touch.locator('#toggle').isVisible(),true)
  await display(touch,'scene.html')
  await touch.waitForSelector('[data-state=ready]')
  await touch.evaluate(()=>scrollTo(0,70))
  await ticks(touch)
  assert.equal(await touch.locator('[data-scene]').getAttribute('data-angle'),'0.000')
  await touch.tap('#next')
  await ticks(touch)
  assert.notEqual(await touch.locator('[data-scene]').getAttribute('data-angle'),'0.000')
  console.log('PASS touch, history, DPR 2 and reduced motion with discrete controls')
  await touch.close()
  const plain=await page({javaScriptEnabled:false})
  await display(plain)
  for(const key of ['#links','#keel','#point','#rim'])assert.ok(await plain.isVisible(key))
  await display(plain,'scene.html')
  assert.ok(await plain.isVisible('#poster'))
  await plain.close()
  const gl=await page({viewport:{width:1280,height:800}})
  await gl.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type.startsWith('webgl')?null:original.call(this,type,...args)
    }
  })
  await display(gl,'scene.html')
  await gl.waitForSelector('[data-state=failed]')
  assert.ok(await gl.isVisible('#poster'))
  await gl.close()
  console.log('PASS no JS and denied WebGL')
  const live=await page({viewport:{width:1280,height:800}})
  await display(live,'scene.html')
  await live.waitForSelector('[data-state=ready]')
  const angle=()=>live.locator('[data-scene]').getAttribute('data-angle')
  const before=await angle()
  await live.locator('canvas').hover({position:{x:28,y:26}})
  await ticks(live)
  assert.notEqual(await angle(),before)
  const hovered=await angle()
  await live.evaluate(()=>scrollTo({top:490,behavior:'instant'}))
  await ticks(live)
  assert.notEqual(await angle(),hovered)
  const supported=await live.evaluate(()=>{
    const context=document.querySelector('canvas').getContext('webgl')
    window.loss=context.getExtension('WEBGL_lose_context')
    window.loss?.loseContext()
    return !!window.loss
  })
  if(supported){
    await live.waitForSelector('[data-state=lost]')
    assert.ok(await live.isVisible('#poster'))
    await live.evaluate(()=>window.loss.restoreContext())
    await live.waitForSelector('[data-state=ready]')
    assert.ok(await live.isVisible('canvas'))
    console.log('PASS hover, scroll, WebGL loss and restored context')
  }else{blocked=true;console.log('BLOCKED WEBGL_lose_context unavailable')}
  await live.route('**/boat.json',r=>r.fulfill({status:404,body:'missing'}))
  await display(live,'scene.html')
  await live.waitForSelector('[data-state=failed]')
  await live.unroute('**/boat.json')
  await live.click('#retry')
  await live.waitForSelector('[data-state=ready]')
  assert.equal(await live.locator('canvas').count(),1)
  console.log('PASS missing model HTTP 404 and retry')
  await live.close()
}finally{await browser.close()}
if(blocked)process.exitCode=2
