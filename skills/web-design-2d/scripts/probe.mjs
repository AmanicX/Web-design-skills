// Serialized into the inspected browser. No package state or server required.
export function observe(){
  const log=window.__wcLog={long:[],lcp:null,shifts:0,support:PerformanceObserver.supportedEntryTypes,changes:[]}
  for(const type of ['longtask','largest-contentful-paint','layout-shift']){
    if(!log.support.includes(type)) continue
    new PerformanceObserver(list=>{
      for(const e of list.getEntries()){
        if(type==='longtask') log.long.push(e.duration)
        if(type==='largest-contentful-paint') log.lcp=e.startTime
        if(type==='layout-shift' && !e.hadRecentInput) log.shifts+=e.value
      }
    }).observe({type,buffered:true})
  }
  const seen=new WeakSet()
  function sample(){
    for(const a of document.getAnimations()){
      if(seen.has(a) || !a.effect?.getKeyframes) continue
      seen.add(a)
      const keys=a.effect.getKeyframes(), target=a.effect.target
      const alpha=[...new Set(keys.map(k=>k.opacity).filter(v=>v!=null))]
      if(log.changes.length<300) log.changes.push({
        target:target?.id ? '#'+target.id : target?.tagName, alpha,
        fields:Object.keys(keys[0]||{}), duration:a.effect.getTiming().duration
      })
    }
    requestAnimationFrame(sample)
  }
  requestAnimationFrame(sample)
}

export function inspect({tokens={},axes=[],repeats=[]}){
  const findings=[], styles=[], groups=new Map(), doc=document.documentElement
  const log=window.__wcLog
  const label=el=>el.id ? '#'+CSS.escape(el.id) :
    `${el.tagName.toLowerCase()}:nth-of-type(${[...el.parentElement.children].filter(x=>x.tagName===el.tagName).indexOf(el)+1})`
  function selector(el){
    const bits=[]
    while(el?.parentElement){ bits.unshift(label(el)); if(el.id)break;el=el.parentElement }
    return bits.join(' > ') || 'html'
  }
  const add=(rule,target,reason,confidence='high',source=location.pathname)=>
    findings.push({rule,target,reason,confidence,source})
  if(doc.scrollWidth>doc.clientWidth+1) add('page-overflow','html',`${doc.scrollWidth} > ${doc.clientWidth}`)
  const rgb=s=>/^rgb\((\d+), (\d+), (\d+)\)$/.exec(s)?.slice(1).map(Number)
  function lum(values){
    return values.reduce((sum,n,i)=>{
      const v=n/255
      return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
    },0)
  }
  function group(id,values,who){
    const prior=groups.get(id)
    if(!prior) groups.set(id,{values,who})
    else if(values.some((v,i)=>Math.abs(v-prior.values[i])>2))
      add('geometry',who,`${id} ${values} differs from ${prior.who} ${prior.values}`,'review')
  }
  for(const el of document.querySelectorAll('body *')){
    const b=el.getBoundingClientRect()
    if(!b.width || !b.height) continue
    const s=getComputedStyle(el), who=selector(el)
    if(s.visibility==='hidden')continue
    if((b.left < -1 || b.right>doc.clientWidth+1) && !el.closest('[data-local-scroll]'))
      add('bounds',who,`x=${b.left.toFixed(1)} to ${b.right.toFixed(1)}`,'review')
    if(el.matches('img')){
      if(!el.complete || !el.naturalWidth) add('image',who,'missing or not yet loaded',el.loading==='lazy'?'review':'high')
      if(!el.hasAttribute('alt')) add('alt',who,'missing alt attribute')
    }
    if(el.matches('button,a[href],input,select,textarea,[role=button]')){
      if(el===document.activeElement && el.matches(':focus-visible') &&
        (s.outlineStyle==='none' || parseFloat(s.outlineWidth)===0) && s.boxShadow==='none')
        add('focus',who,'no outline or shadow on keyboard focus; check other indicators','review')
      if(Math.min(b.width,b.height)<24) add('target',who,'check size, spacing and exceptions','review')
      if(![el.innerText,el.getAttribute('aria-label'),el.getAttribute('aria-labelledby'),el.labels?.length,
          el.querySelector('img[alt]')].some(Boolean)) add('name',who,'check computed accessible name','review')
    }
    if([...el.childNodes].some(n=>n.nodeType===3 && n.textContent.trim())){
      let bg, node=el
      while(node){
        const style=getComputedStyle(node)
        if(style.backgroundImage!=='none' || style.opacity!=='1')break
        if(style.backgroundColor!=='rgba(0, 0, 0, 0)'){bg=rgb(style.backgroundColor);break}
        node=node.parentElement
      }
      const fg=rgb(s.color)
      if(fg && bg){
        const a=lum(fg),d=lum(bg),ratio=(Math.max(a,d)+.05)/(Math.min(a,d)+.05)
        const big=parseFloat(s.fontSize)>=24 || (+s.fontWeight>=700 && parseFloat(s.fontSize)>=18.667)
        if(ratio<(big?3:4.5))add('contrast',who,`solid estimate ${ratio.toFixed(3)}:1`,'review')
      }
    }
    for(const key of axes) if(el.matches(key))group(`edges ${key}`,[b.left,b.right],who)
    for(const key of repeats) if(el.matches(key))group(`size ${key}`,[b.width,b.height],who)
    for(const [key,rules] of Object.entries(tokens)){
      if(!el.matches(key))continue
      const sample={target:who,x:b.x,y:b.y,width:b.width,height:b.height}
      for(const [prop,allowed] of Object.entries(rules)){
        const actual=s.getPropertyValue(prop)
        sample[prop]=actual
        if(!allowed.includes(actual))add('token',who,`${prop}: ${actual}; expected ${allowed.join(' or ')}`,'review')
      }
      styles.push(sample)
    }
  }
  function rules(list,source){
    for(const rule of list){
      if(rule instanceof CSSKeyframesRule){
        const values=new Set([...rule.cssRules].map(k=>k.style.opacity).filter(Boolean))
        if(values.size) add('keyframe-alpha',rule.name,'check opacity keys: '+[...values].join(','),'review',source)
      }else if(rule.cssRules) rules(rule.cssRules,source)
      if(rule.selectorText && rule.style?.transitionProperty?.split(/,\s*/).some(k=>['opacity','all'].includes(k))){
        add('transition',rule.selectorText,'explicit opacity or broad transition; confirm changing value','review',source)
      }
    }
  }
  for(const sheet of document.styleSheets){
    try{ rules(sheet.cssRules, sheet.href ? new URL(sheet.href).pathname : location.pathname) }
    catch{ add('stylesheet','document','sheet not readable','review') }
  }
  for(const a of log?.changes || []) if(a.alpha.length>1)add('fade',a.target,`animated alpha ${a.alpha.join(' to ')}`)
  const entries=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
  const resources=entries.map(e=>({path:new URL(e.name).pathname.slice(0,180),type:e.initiatorType,
    transfer:e.transferSize,encoded:e.encodedBodySize,decoded:e.decodedBodySize,duration:e.duration}))
  const sum=regex=>resources.filter(x=>regex.test(x.path)).reduce((s,e)=>s+e.encoded,0)
  const metrics={encodedBody:sum(/./),scriptBytes:sum(/\.m?js$/i),cssBytes:sum(/\.css$/i),
    imageBytes:sum(/\.(png|jpe?g|webp|svg|avif|gif)$/i),fontBytes:sum(/\.(woff2?|ttf|otf)$/i),
    maxLongTaskMs:log?.support.includes('longtask')?Math.max(0,...log.long):null}
  const links=[...document.querySelectorAll('a[href]')].map(a=>a.href)
  for(const url of links){
    const u=new URL(url)
    if(u.origin===location.origin && u.pathname===location.pathname && u.hash && !document.getElementById(decodeURIComponent(u.hash.slice(1))))
      add('fragment',u.hash,'no matching id','review')
  }
  return {findings,styles,log,metrics,resources,links,active:selector(document.activeElement||doc),
    canvases:document.querySelectorAll('canvas').length,scene:document.querySelector('[data-scene]')?.dataset.state}
}
