// One disposable page, one GL context. Actual vertices, depth testing and perspective.
const $=s=>document.querySelector(s)
const canvas=$('canvas'), stage=$('#stage'), root=$('[data-scene]'), status=$('#status')
const mode=new URLSearchParams(location.search).get('test')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const fine=matchMedia('(hover:hover) and (pointer:fine)')
const events=new AbortController()
function on(target,name,fn){target.addEventListener(name,fn,{signal:events.signal})}
let gl,program,buffer,verts,spin,aspect,frame=0,visible=false,drag=null,user=0,tilt=0,scrollAngle=0
let abort,generation=0,origin=0,range=1,dirtySize=true
function state(name,message){
  root.dataset.state=name
  canvas.hidden=name!=='ready'
  $('#poster').hidden=!canvas.hidden
  $('.controls').hidden=canvas.hidden
  $('#retry').hidden=!['failed','lost'].includes(name)
  status.textContent=message
}
function dispose(){
  if(buffer)gl.deleteBuffer(buffer)
  if(program)gl.deleteProgram(program)
  buffer=program=null
}
function shader(kind,src){
  const s=gl.createShader(kind)
  gl.shaderSource(s,src);gl.compileShader(s)
  const ok=gl.getShaderParameter(s,gl.COMPILE_STATUS)
  if(ok)gl.attachShader(program,s)
  gl.deleteShader(s)
  if(!ok)throw Error('shader unavailable')
}
function build(model){
  if(model.faces.length!==7 || model.points.length!==7)throw Error('invalid model')
  const data=[]
  for(const [a,b,c,light] of model.faces)for(const i of [a,b,c])data.push(...model.points[i],light)
  if(data.length!==84 || !data.every(Number.isFinite))throw Error('invalid geometry')
  dispose()
  program=gl.createProgram()
  shader(gl.VERTEX_SHADER,`
    attribute vec4 point; uniform float angle,aspect; varying float light;
    void main(){
      float c=cos(angle),s=sin(angle);
      float x=c*point.x+s*point.z,z=-s*point.x+c*point.z;
      float y=.92*point.y-.39*z;
      float depth=.39*point.y+.92*z;
      gl_Position=vec4(3.15*x/aspect,3.15*y,-depth,3.1-depth);
      light=point.w;
    }`)
  shader(gl.FRAGMENT_SHADER,`
    precision mediump float; varying float light;
    void main(){ gl_FragColor=vec4(light,light*.96,light*.82,1.); }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('link failed')
  gl.useProgram(program)
  const point=gl.getAttribLocation(program,'point')
  spin=gl.getUniformLocation(program,'angle');aspect=gl.getUniformLocation(program,'aspect')
  buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
  gl.enableVertexAttribArray(point);gl.vertexAttribPointer(point,4,gl.FLOAT,false,0,0)
  gl.enable(gl.DEPTH_TEST);gl.clearColor(.81,.35,.18,1)
  verts=data.length/4;dirtySize=true
}
function draw(){
  frame=0
  if(!program || !visible || document.hidden || gl.isContextLost())return
  if(dirtySize){
    const ratio=Math.min(1.5,devicePixelRatio)
    canvas.width=Math.max(1,Math.round(stage.clientWidth*ratio))
    canvas.height=Math.max(1,Math.round(stage.clientHeight*ratio))
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.uniform1f(aspect,canvas.width/canvas.height)
    dirtySize=false
  }
  const p=Math.max(0,Math.min(1,(scrollY-origin)/range))
  if(!drag)scrollAngle=reduced.matches?0:p*2.4
  gl.uniform1f(spin,user+scrollAngle+(reduced.matches?0:tilt))
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.drawArrays(gl.TRIANGLES,0,verts)
  if(root.dataset.state!=='ready')state('ready','3D view. Drag horizontally or use the rotation controls.')
  root.dataset.angle=(user+scrollAngle+(reduced.matches?0:tilt)).toFixed(3)
}
function request(){if(!frame && visible && !document.hidden)frame=requestAnimationFrame(draw)}
function measure(){
  origin=scrollY+root.getBoundingClientRect().top-32
  range=Math.max(1,root.offsetHeight-stage.offsetHeight)
  dirtySize=true;request()
}
async function load(test){
  const id=++generation
  abort?.abort();abort=new AbortController()
  state('loading','Loading the 3D view. The diagram is available.')
  try{
    gl=test==='disabled'?null:canvas.getContext('webgl',{alpha:false})
    if(!gl || gl.isContextLost())throw Error('no context')
    if(test==='slow')await new Promise(resolve=>setTimeout(resolve,1000))
    if(id!==generation)return
    const response=await fetch('boat.json',{signal:abort.signal})
    if(!response.ok || test==='failure')throw Error('asset unavailable')
    const model=await response.json()
    if(id!==generation)return
    build(model);measure()
  }catch{
    if(id===generation){dispose();state('failed','3D unavailable. Use the diagram and written views.')}
  }
}
on(canvas,'webglcontextlost',e=>{
  e.preventDefault();generation++;abort?.abort();buffer=program=null
  state('lost','Graphics paused. The diagram and text remain available.')
})
on(canvas,'webglcontextrestored',()=>load())
on($('#retry'),'click',()=>load())
for(const [key,d] of [['prev',-1],['next',1],['reset',0]]){
  on($('#'+key),'click',()=>{
    user=d?user+d*Math.PI/6:0;tilt=0;request()
    status.textContent=`Rotation offset: ${Math.round(user*180/Math.PI)} degrees.`
  })
}
on(canvas,'pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  drag={x:e.clientX,start:user,id:e.pointerId}
  canvas.setPointerCapture(e.pointerId)
})
on(canvas,'pointermove',e=>{
  if(drag?.id===e.pointerId)user=drag.start+(e.clientX-drag.x)*Math.PI/stage.clientWidth
  else if(fine.matches && e.pointerType!=='touch' && !reduced.matches){
    const b=canvas.getBoundingClientRect()
    tilt=(e.clientX-b.left-b.width/2)/b.width*.1
  }
  request()
})
on(canvas,'lostpointercapture',()=>{drag=null;request()})
on(canvas,'pointerleave',()=>{tilt=0;request()})
on(window,'scroll',request);on(window,'resize',measure);on(document,'visibilitychange',request)
on(reduced,'change',()=>{tilt=0;request()})
const resize=new ResizeObserver(measure),view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()})
resize.observe(stage);resize.observe(root);view.observe(stage)
on(window,'pagehide',e=>{
  cancelAnimationFrame(frame);frame=0
  if(e.persisted)return
  generation++;abort?.abort();events.abort();resize.disconnect();view.disconnect();dispose()
})
on(window,'pageshow',measure)
load(mode)
