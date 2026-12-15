// Cache just eight canvas frames (~2.35 MiB RGBA), one decoded video.
const clip=document.querySelector('video'), poster=document.querySelector('img')
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
const allow=matchMedia('(min-width:48rem) and (min-height:40rem) and (prefers-reduced-motion:no-preference)')
const frames=new Map()
let manual=false, wanted=0, frame=0, index=-1
function seek(){
  if(!allow.matches || manual || clip.seeking || !Number.isFinite(clip.duration) ||
    !clip.seekable.length || !clip.seekable.end(0))return
  const t=wanted*Math.max(0,clip.duration-1/24)
  if(Math.abs(clip.currentTime-t)>1/48)clip.currentTime=t
}
function paint(){
  frame=0
  if(!allow.matches || manual || !ctx || !poster.naturalWidth){
    poster.hidden=false;canvas.hidden=true
    return
  }
  wanted=Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))
  const next=Math.round(7*wanted)
  if(next!==index){
    index=next
    if(!frames.has(next)){
      const f=document.createElement('canvas')
      f.width=320;f.height=240
      const pen=f.getContext('2d')
      pen.fillStyle='#ce592f';pen.fillRect(0,0,320,240)
      pen.translate(160,120);pen.scale(Math.cos(next*Math.PI/7),1)
      pen.drawImage(poster,-160,-120,320,240)
      frames.set(next,f)
    }
    ctx.drawImage(frames.get(next),0,0)
  }
  poster.hidden=true;canvas.hidden=false;seek()
}
function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
for(const type of ['pointerdown','keydown','play'])clip.addEventListener(type,()=>{manual=true;schedule()})
clip.addEventListener('seeked',seek)
clip.addEventListener('loadedmetadata',schedule)
// The stdlib demo server has no byte ranges. Only this known small local clip
// is eligible for an in-memory URL. Larger production media needs range support.
clip.addEventListener('canplay',async()=>{
  if(!allow.matches || manual || (clip.seekable.length && clip.seekable.end(0)>0))return
  try {
    const response=await fetch('turn.webm')
    if(!response.ok || Number(response.headers.get('content-length'))>50000)return
    const media=await response.blob()
    if(manual || media.size>50000)return
    const url=URL.createObjectURL(media)
    clip.src=url
    addEventListener('pagehide',e=>{if(!e.persisted)URL.revokeObjectURL(url)})
  }catch{ /* Native player and still remain available. */ }
},{once:true})
poster.addEventListener('load',schedule)
allow.addEventListener('change',schedule)
addEventListener('resize',schedule)
addEventListener('scroll',schedule,{passive:true})
schedule()
