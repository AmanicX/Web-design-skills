const toggle=document.querySelector('#toggle'), links=document.querySelector('#links')
const narrow=matchMedia('(max-width:47.999rem)'), reduce=matchMedia('(prefers-reduced-motion:reduce)')
if(toggle && links){
  const rail=toggle.parentElement
  rail.classList.add('enhanced')
  function position(){
    if(!narrow.matches || links.hidden)return
    const r=rail.getBoundingClientRect(), anchor=toggle.getBoundingClientRect()
    const below=innerHeight-r.bottom-16, above=r.top-16
    const up=above>below && below<links.scrollHeight
    const x=anchor.left+anchor.width/2-r.left
    Object.assign(links.style,{top:up?'auto':'calc(100% + 6px)',bottom:up?'calc(100% + 6px)':'auto',
      maxHeight:Math.max(60,up?above:below)+'px',transformOrigin:`${x}px ${up?'bottom':'top'}`})
  }
  function set(open,animate=false){
    links.getAnimations().forEach(a=>a.cancel())
    toggle.hidden=!narrow.matches
    links.hidden=narrow.matches && !open
    toggle.setAttribute('aria-expanded',String(narrow.matches && open))
    if(!narrow.matches)links.removeAttribute('style')
    if(open && narrow.matches){
      position()
      if(animate && !reduce.matches)links.animate([{transform:'scale(.975)'},{transform:'scale(1)'}],
        {duration:180,easing:'cubic-bezier(.2,.8,.2,1)'})
    }
  }
  toggle.addEventListener('click',e=>set(links.hidden,e.detail>0))
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && narrow.matches && !links.hidden){set(false);toggle.focus()}
  })
  document.addEventListener('click',e=>{if(!rail.contains(e.target)||links.contains(e.target))set(false)})
  rail.addEventListener('focusout',e=>{if(e.relatedTarget && !rail.contains(e.relatedTarget))set(false)})
  narrow.addEventListener('change',()=>set(false))
  reduce.addEventListener('change',()=>links.getAnimations().forEach(a=>a.finish()))
  addEventListener('resize',position)
  set(false)
}
const strip=document.querySelector('.tabs')
if(strip){
  const tabs=[...strip.querySelectorAll('a')], panels=tabs.map(a=>document.querySelector(a.hash))
  const bar=document.createElement('span')
  bar.className='marker';bar.setAttribute('aria-hidden','true')
  strip.append(bar);strip.setAttribute('role','tablist');strip.setAttribute('aria-label','Boat landmarks')
  let active=0
  function place(move=false){
    const el=tabs[active],x=el.offsetLeft,w=el.offsetWidth
    bar.classList.toggle('moving',move)
    bar.style.width=w+'px';bar.style.transform=`translateX(${x}px)`
  }
  function choose(i,move=false){
    active=i
    tabs.forEach((el,n)=>{
      el.tabIndex=n===i?0:-1;el.setAttribute('aria-selected',String(i===n));panels[n].hidden=n!==i
    })
    place(move)
  }
  tabs.forEach((a,i)=>{
    const panel=panels[i]
    a.id='tab-'+panel.id;a.setAttribute('role','tab');a.setAttribute('aria-controls',panel.id)
    panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',a.id);panel.tabIndex=0
    a.addEventListener('click',e=>{e.preventDefault();choose(i,e.detail>0)})
    a.addEventListener('keydown',e=>{
      const step=getComputedStyle(strip).direction==='rtl'?-1:1
      const j=({ArrowRight:i+step,ArrowLeft:i-step,Home:0,End:tabs.length-1,' ':i})[e.key]
      if(typeof j!=='number')return
      e.preventDefault();choose((j+tabs.length)%tabs.length);tabs[active].focus()
      tabs[active].scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
    })
  })
  choose(Math.max(0,panels.findIndex(p=>'#'+p.id===location.hash)))
  new ResizeObserver(()=>place()).observe(strip)
  document.fonts.ready.then(()=>place())
}
const width=document.querySelector('#width')
if(width) width.form.addEventListener('submit',event=>{
  event.preventDefault()
  width.form.querySelector('output').value=`Fold at ${width.valueAsNumber/2} mm.`
})
