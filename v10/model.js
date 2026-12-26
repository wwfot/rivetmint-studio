import * as T from '../vendor/three.module.js'
import {island} from './islands.js'
import {monogram} from './monogram.js'

const stage=document.querySelector('.world'), canvas=stage.querySelector('canvas')
const still=matchMedia('(prefers-reduced-motion:reduce)')
export function mount(context){
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,1,1600)
 const key=new T.DirectionalLight(0xfff4de,2.14)
 key.castShadow=true
 key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-210,right:210,top:210,bottom:-210,near:1,far:950})
 key.shadow.normalBias=.65
 key.shadow.bias=-.0002
 key.position.set(-230,389,246)
 const rim=new T.DirectionalLight(0xaddaff,.94)
 rim.position.set(5,3,-4)
 scene.add(key,rim,new T.HemisphereLight(0xdeefff,0xaccaff,1.05))
 const worlds=new Map()
 const letter=monogram(scene)
 let active,mesh,explode=false,spread=0,tx=0,ty=0,x=0,y=0,turn=0,scroll=0
 let last=0,id=0,visible=true,lost=false
 const toggle=document.querySelector('.layers10')
 explode=toggle.getAttribute('aria-pressed')==='true'
 function draw(){
  if(!id&&visible&&!document.hidden&&!lost){
   if(performance.now()-last>150)last=performance.now()-16
   id=requestAnimationFrame(paint)
  }
 }
 function paint(now){
  id=0
  if(!visible||lost)return
  const damping=still.matches?1:1-Math.exp(-Math.min(96,now-last)/108)
  last=now
  const target=explode&&active==='studio'?1:0
  if(Math.abs(spread-target)>.0001){
   spread+=(target-spread)*damping
   letter.explode(spread)
   if(active==='studio')renderer.shadowMap.needsUpdate=true
  }
  x+=(tx-x)*damping;y+=(ty-y)*damping
  turn*=1-damping
  const s=still.matches?0:scroll
  const radius=(active==='mc'?191:active==='biz'?177:171)+7*spread
  camera.left=camera.bottom=-radius;camera.top=camera.right=radius
  camera.updateProjectionMatrix()
  const yaw=(active==='studio' ? .48 : .61)+x*.6+.32*spread+turn+s*.46
  const pitch=(active==='studio' ? .27 : .34)+y*.28+.13*s
  const h=active==='mc'?61:active==='studio'?42:48
  camera.position.set(630*Math.sin(yaw)*Math.cos(pitch),630*Math.sin(pitch)+h,630*Math.cos(yaw)*Math.cos(pitch))
  camera.lookAt(0,h,0)
  renderer.render(scene,camera)
  stage.classList.add('rendered')
  if(Math.abs(x-tx)+Math.abs(y-ty)+Math.abs(spread-target)+Math.abs(turn)>.001)draw()
 }
 function switchMode(mode){
  if(mode===active)return
  if(mesh){
   scene.remove(mesh,letter.root)
   turn=-.58
  }
  active=mode
  if(!worlds.has(mode))worlds.set(mode,island(mode))
  mesh=worlds.get(mode)
  scene.add(mesh)
  if(mode==='studio')scene.add(letter.root)

  renderer.shadowMap.needsUpdate=true
  draw()
 }
 function fit(){
  const size=Math.min(1050,Math.ceil(canvas.clientWidth*Math.min(devicePixelRatio,1.75)))
  if(size&&size!==canvas.width){renderer.setSize(size,size,false);draw()}
 }
 new ResizeObserver(fit).observe(canvas)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;draw()}).observe(stage)
 stage.addEventListener('pointermove',e=>{
  if(still.matches||e.pointerType!=='mouse')return
  const b=canvas.getBoundingClientRect()
  tx=(e.clientX-b.left)/b.width-.5;ty=(e.clientY-b.top)/b.height-.5
  draw()
 })
 stage.addEventListener('pointerleave',()=>{tx=ty=0;draw()})
 toggle.addEventListener('click',()=>{
  explode=toggle.getAttribute('aria-pressed')==='true'
  draw()
 })
 document.addEventListener('rm:direction',e=>switchMode(e.detail))
 document.addEventListener('visibilitychange',draw)
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();lost=true;stage.classList.remove('rendered')
 })
 canvas.addEventListener('webglcontextrestored',()=>{
  lost=false;renderer.shadowMap.needsUpdate=true;draw()
 })
 window.ScrollTrigger?.create({trigger:stage,start:'center 42%',end:'bottom top',onUpdate:self=>{scroll=self.progress;draw()}})
 fit()
 switchMode(stage.closest('[data-world]').dataset.world)
}
