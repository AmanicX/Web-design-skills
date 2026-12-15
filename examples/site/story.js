const $=s=>document.querySelector(s)
const story=$('#story'), figure=$('.drawing'),meter=$('.meter'),strip=$('.strip')
const enabled=matchMedia('(min-width:48rem) and (min-height:36rem) and (prefers-reduced-motion:no-preference)')
let start,travel,total,excess,id=0
function measure(){
  story.classList.toggle('linked',enabled.matches)
  start=scrollY+story.getBoundingClientRect().top-32
  travel=Math.max(1,story.offsetHeight-figure.offsetHeight)
  total=Math.max(1,document.documentElement.scrollHeight-innerHeight)
  excess=strip.offsetWidth-figure.offsetWidth
  schedule()
}
const bound=x=>Math.min(1,Math.max(0,x))
function draw(){
  id=0
  const y=scrollY, on=enabled.matches, p=on?bound((y-start)/travel):1
  meter.hidden=!on
  meter.style.transform=`scaleX(${bound(y/total)})`
  $('#far').setAttribute('transform',`translate(0 ${on?-12*p:0})`)
  $('#paper').setAttribute('transform',`translate(220 ${160+(on?8*p:0)}) scale(${on?1+.07*p:1}) translate(-220 -160)`)
  $('#panel').setAttribute('transform',`translate(${(1-p)*32} 0)`)
  $('#line').style.strokeDashoffset=1-p
  $('#shape').setAttribute('width',40+246*p)
  strip.style.transform=`translateX(${-excess*p}px)`
  strip.style.clipPath=`inset(0 ${30*(1-p)}% 0 0)`
  $('#mark').style.transform=`scaleX(${.3+.7*p})`
  document.querySelectorAll('.snap a').forEach((a,i)=>{
    if(on && i===Math.min(2,Math.floor(3*p)))a.setAttribute('aria-current','step')
    else a.removeAttribute('aria-current')
  })
}
function schedule(){if(!id)id=requestAnimationFrame(draw)}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',measure)
addEventListener('pageshow',measure)
enabled.addEventListener('change',measure)
new ResizeObserver(measure).observe(story)
document.fonts.ready.then(measure)
measure()
