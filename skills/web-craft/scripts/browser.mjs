import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {inspect,observe} from './probe.mjs'

const [originArg, configFile, out, axeFile] = process.argv.slice(2)
const report={timestamp:new Date().toISOString(),status:'BLOCKED',runs:[]}
let browser,created=false
const need=(condition,message)=>{if(!condition)throw Error(message)}
const safePath=url=>new URL(url).pathname
const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max
const digest=text=>createHash('sha256').update(text).digest('hex')

try{
  need(originArg&&configFile&&out,'browser.mjs http://127.0.0.1:PORT config.json NEW_FOLDER [trusted-axe.min.js]')
  const base=new URL(originArg)
  need(base.protocol==='http:' && ['127.0.0.1','[::1]'].includes(base.hostname) &&
    base.href===base.origin+'/','loopback HTTP origin only, no credentials or paths')
  const raw=fs.readFileSync(configFile,'utf8'), c=JSON.parse(raw)
  const {engine='chromium',dpr=1,repeat=1,routes,widths,reduced=false,noJS=false,budget={},exceptions=[]}=c
  need(['chromium','webkit','firefox'].includes(engine) && Number.isFinite(dpr) && dpr>=1&&dpr<=3 &&
    integer(repeat,1,10) && typeof reduced==='boolean' && typeof noJS==='boolean','invalid browser settings')
  need(Array.isArray(widths)&&widths.length&&widths.every(([w,h])=>integer(w,240,4096)&&integer(h,200,4096)),'invalid widths')
  need(Array.isArray(routes)&&routes.length && routes.length*widths.length*repeat<=300,'invalid or excessive run matrix')
  need(exceptions.every(e=>e.reason&&e.owner&&e.target&&e.path&&e.rule&&e.width),'incomplete exception')
  for(const r of routes){
    need(typeof r.path==='string'&&/^\/(?!\/)/.test(r.path)&&new URL(r.path,base).origin===base.origin,'invalid path')
    need(!r.expectStatus || integer(r.expectStatus,400,499),'expected status must be 4xx')
    need((r.steps||[]).length<=60,'too many steps')
  }
  fs.mkdirSync(out,{mode:0o700});created=true
  Object.assign(report,{origin:base.origin,config:c,configSHA256:digest(raw),engine,dpr,repeat,reduced,noJS,
    platform:process.platform,runtime:globalThis.Deno?.version.deno||process.version,
    cache:'fresh context per route, routing disables HTTP cache',field:'NOT RUN',
    scanner:axeFile?'requested':'NOT RUN',profile:'unthrottled host, synthetic local data only'})
  const axe=axeFile ? fs.readFileSync(axeFile,'utf8') : null
  need(!axeFile || (axe && !noJS),'axe requires a nonempty trusted file and JS')
  const pw=await import('playwright')
  browser=await pw[engine].launch(engine==='chromium'?{chromiumSandbox:true}:{})
  report.version=browser.version()
  for(let trial=1;trial<=repeat;trial++)for(const [width,height] of widths)for(const r of routes){
    const id=`${report.runs.length+1}-${width}x${height}-${trial}`
    const run={id,trial,width,height,path:r.path,events:[],states:[],failures:[],blocked:[]}
    report.runs.push(run)
    const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,javaScriptEnabled:!noJS,
      reducedMotion:reduced?'reduce':'no-preference',forcedColors:c.forcedColors?'active':'none',
      hasTouch:!!c.touch,serviceWorkers:'block',acceptDownloads:false})
    try{
      await ctx.route('**/*',route=>{
        const u=new URL(route.request().url())
        if(u.origin===base.origin)return route.continue()
        run.failures.push('outside origin request blocked')
        return route.abort()
      })
      await ctx.routeWebSocket('**/*',ws=>ws.close())
      if(c.trace)await ctx.tracing.start({screenshots:true,snapshots:true})
      await ctx.addInitScript(observe)
      const p=await ctx.newPage()
      p.setDefaultTimeout(4500)
      p.on('pageerror',e=>run.failures.push('page: '+e.message.slice(0,180)))
      p.on('console',m=>{
        if(['error','warning'].includes(m.type())){
          const expected=r.expectStatus && m.text().includes(`status of ${r.expectStatus}`)
          run.events.push({type:m.type(),expected:!!expected,message:m.text().slice(0,200)})
          if(!expected && m.type()==='error')run.failures.push('console error')
        }
      })
      p.on('requestfailed',request=>run.failures.push(`network: ${safePath(request.url())} ${request.failure()?.errorText}`))
      p.on('response',res=>{
        if(res.status()>=400){
          const expected=res.request().isNavigationRequest() && res.status()===r.expectStatus && res.url()===new URL(r.path,base).href
          run.events.push({type:'http',path:safePath(res.url()),status:res.status(),expected})
          if(!expected)run.failures.push(`HTTP ${res.status()} ${safePath(res.url())}`)
        }
      })
      const res=await p.goto(new URL(r.path,base).href,{waitUntil:'load',timeout:15000})
      need(res && (r.expectStatus ? res.status()===r.expectStatus : res.ok()),'unexpected navigation result')
      const headers=await res.allHeaders()
      run.headers=Object.fromEntries(['content-type','x-content-type-options','cache-control','referrer-policy',
        'content-security-policy','permissions-policy'].map(k=>[k,k==='content-security-policy'?!!headers[k]:headers[k]||null]))
      let scannerLoaded=false
      p.on('framenavigated',frame=>{if(frame===p.mainFrame())scannerLoaded=false})
      let initial=true
      async function capture(state,component){
        need(/^[a-z0-9-]{1,48}$/.test(state),'use short lowercase state names')
        const data=await p.evaluate(inspect,{tokens:c.tokens,axes:c.axes,repeats:c.repeats})
        const shot=`${id}-${run.states.length}-${state}.png`
        const {links,...measure}=data
        const sample={state,shot,...measure}
        run.states.push(sample)
        if(component)await p.locator(component).screenshot({path:path.join(out,shot)})
        else await p.screenshot({path:path.join(out,shot),fullPage:initial})
        for(const f of data.findings){
          const ex=exceptions.find(e=>e.rule===f.rule && e.target===f.target && e.width===width && e.path===r.path)
          if(ex && f.confidence==='review')f.exception=ex
          else run.failures.push(`${state}: ${f.rule} ${f.target}`)
        }
        if(axe){
          try{
            if(!scannerLoaded){
              await p.addScriptTag({content:axe})
              report.scanner=await p.evaluate(()=>window.axe.version)
              scannerLoaded=true
            }
            sample.axe=await p.evaluate(async()=>{
              const result=await window.axe.run(document)
              return {passes:result.passes.length,
                violations:result.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)})),
                incomplete:result.incomplete.map(v=>v.id)}
            })
            if(sample.axe.violations.length)run.failures.push(`${state}: scanner violations`)
            else if(!sample.axe.passes)run.blocked.push(`${state}: no conclusive scanner results`)
          }catch(e){
            run.blocked.push(`${state}: scanner unavailable: ${e.message.slice(0,180)}`)
          }
        }
        if(initial){
          for(const [k,limit] of Object.entries(budget)){
            need(Number.isFinite(limit)&&limit>=0 && Object.hasOwn(data.metrics,k),'invalid budget '+k)
            if(data.metrics[k]==null)run.blocked.push(`unsupported metric ${k}`)
            else if(data.metrics[k]>limit)run.failures.push(`${k}: ${data.metrics[k]} > ${limit}`)
          }
          if(c.checkLinks){
            const urls=new Set(links.map(x=>new URL(x)).filter(u=>u.origin===base.origin && !u.search && !u.username && !u.password)
              .map(u=>u.pathname))
            need(urls.size<=50,'limit link scope to 50 local paths')
            for(const url of urls){
              const result=await ctx.request.head(base.origin+url,{maxRedirects:0,timeout:4000})
              if(result.status()>=400)run.failures.push(`link HEAD ${result.status()} ${url}`)
              if(result.status()>=300 && result.status()<400)run.events.push({type:'unfollowed redirect',url})
            }
          }
          initial=false
        }
      }
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      if(r.ready)await p.locator(r.ready).first().waitFor({state:'visible'})
      await capture('initial')
      for(const [action,arg,extra] of r.steps||[]){
        switch(action){
          case 'click':await p.locator(arg).click();break
          case 'tap':await p.locator(arg).tap();break
          case 'hover':await p.locator(arg).hover();break
          case 'key':await p.keyboard.press(arg);break
          case 'focus':await p.locator(arg).focus();break
          case 'focused':need(await p.locator(arg).evaluate(el=>el===document.activeElement),'wrong focus: '+arg);break
          case 'visible':case 'hidden':await p.locator(arg).waitFor({state:action});break
          case 'assert':need(await p.locator(arg).count()===1,'missing or ambiguous: '+arg);break
          case 'videoAt':
            need(Number.isFinite(arg)&&arg>=0&&arg<=1,'bad video position')
            await p.waitForFunction(t=>{
              const video=document.querySelector('video')
              return video && video.readyState>=2 && !video.seeking &&
                Math.abs(video.currentTime/video.duration-t)<.04
            },arg)
            break
          case 'back':await p.goBack();break
          case 'scroll':
            need(Number.isFinite(arg)&&arg>=0&&arg<=1,'bad scroll fraction')
            await p.evaluate(t=>scrollTo({top:t*(document.documentElement.scrollHeight-innerHeight),behavior:'instant'}),arg)
            await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
            break
          case 'seek':
            need(Number.isFinite(arg)&&arg>=0&&arg<=1,'bad animation fraction')
            need(await p.evaluate(f=>{
              const list=document.getAnimations().filter(a=>Number.isFinite(a.effect.getComputedTiming().endTime))
              for(const a of list){a.pause();a.currentTime=a.effect.getComputedTiming().endTime*f}
              return list.length
            },arg),'no seekable animation')
            break
          case 'capture':await capture(arg,extra);break
          default:throw Error('unsupported step '+action)
        }
      }
      if(r.steps?.length)await capture('final')
      if(c.trace)await ctx.tracing.stop({path:path.join(out,id+'-journey.zip')})
    }catch(e){run.failures.push(e.message.slice(0,350))}
    finally{await ctx.close()}
  }
  report.status=report.runs.some(r=>r.failures.length)?'FAIL':
    report.runs.some(r=>r.blocked.length)||!report.runs.length?'BLOCKED':'PASS'
}catch(e){report.error=e.message.slice(0,500)}
finally{
  if(browser)await browser.close()
  if(created)fs.writeFileSync(path.join(out,'run.json'),JSON.stringify(report,null,2))
  console.log(report.status,report.runs.length,'runs',report.error||'',
    report.runs.flatMap(r=>[...r.failures,...r.blocked]).slice(0,8))
  process.exitCode={PASS:0,FAIL:1,BLOCKED:2}[report.status]
}
