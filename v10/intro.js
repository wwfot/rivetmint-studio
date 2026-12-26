(() => {
 const intro=document.querySelector('[data-world]')
 const stage=intro.querySelector('.world')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const tabs=[...intro.querySelectorAll('[data-scene]')]
 const poster=stage.querySelector('img')
 const list=tabs.map(b=>b.dataset.scene)
 let current='studio'
 const layers=intro.querySelector('.layers10')
 intro.querySelector('.switch10').hidden=false
 layers.hidden=false
 function updatePoster(){
  poster.src='v10/'+(current==='studio'&&layers.getAttribute('aria-pressed')==='true'?'open':current)+'.webp'
 }
 layers.addEventListener('click',()=>{
  const expanded=layers.getAttribute('aria-pressed')!=='true'
  layers.setAttribute('aria-pressed',String(expanded))
  layers.querySelector('span').textContent=layers.dataset[expanded?'close':'open']
  updatePoster()
  if(!motion.matches&&!stage.classList.contains('rendered')){
   poster.animate([{opacity:.55,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
  }
 })
 function display(mode) {
  if(!list.includes(mode)||mode===current)return
  current=mode
  intro.dataset.world=mode
  for(const copy of intro.querySelectorAll('[data-copy]'))copy.hidden=mode!==copy.dataset.copy
  for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.scene===mode))
  layers.hidden=mode!=='studio'
  updatePoster()
  document.dispatchEvent(new CustomEvent('rm:direction',{detail:mode}))
  if(!motion.matches&&window.gsap) {
   gsap.fromTo('.copy10:not([hidden])>*',{opacity:.15,y:12},{opacity:1,y:0,duration:.4,stagger:.042,ease:'power3.out',overwrite:true})
   gsap.fromTo('.world canvas,.world img',{scale:.88,opacity:.2},{scale:1,opacity:1,duration:.5,ease:'power3.out',overwrite:true,clearProps:'transform,opacity'})
  }
 }
 document.addEventListener('rm:quote',e=>display(e.detail))
 tabs.forEach(button=>{
  const choose=()=>display(button.dataset.scene)
  button.addEventListener('click',choose)
  // After a swipe Chromium may deliver the next tap without a synthetic click.
  // Limit the fallback to a stationary tap on the original control.
  let touch
  button.addEventListener('pointerdown',e=>{
   touch=e.pointerType==='touch'&&e.isPrimary?e:null
  })
  button.addEventListener('pointercancel',()=>touch=null)
  button.addEventListener('pointerup',e=>{
   if(touch?.pointerId===e.pointerId&&Math.hypot(e.clientX-touch.clientX,e.clientY-touch.clientY)<9)choose()
   touch=null
  })
 })
 let start
 stage.addEventListener('pointerdown',e=>{
  if(e.target.closest('button')||!e.isPrimary)return
  start=[e.clientX,e.clientY]
  stage.setPointerCapture(e.pointerId)
 })
 stage.addEventListener('pointercancel',()=>start=null)
 stage.addEventListener('pointerup',e=>{
  if(!start||!e.isPrimary)return
  const dx=e.clientX-start[0],dy=e.clientY-start[1]
  start=null
  if(Math.abs(dx)>Math.max(46,Math.abs(dy)*1.5))display(list[(list.indexOf(current)+(dx<0?1:2))%3])
 })
 // Direct anchors remain usable while Three initializes. Posters are renders of the same scenes.
 if(!navigator.connection?.saveData){
  const preload=()=>{
   for(const name of ['mc','biz','open'])new Image().src='v10/'+name+'.webp'
  }
  if(document.readyState==='complete')preload()
  else window.addEventListener('load',preload,{once:true})
  if(!motion.matches){
   const context=stage.querySelector('canvas').getContext('webgl2',{alpha:true,antialias:true})
   if(!context)return
   const info=context.getExtension('WEBGL_debug_renderer_info')
   if(info&&/swiftshader|llvmpipe|software rasterizer/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL)))return
   import('./model.js').then(({mount})=>mount(context)).catch(error=>console.warn('RivetMint 3D',error))
  }
 }
})()
