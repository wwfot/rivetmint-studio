(() => {
 const $=s=>document.querySelector(s)
 const panel=$('#rm-panel'),search=$('.rm-bar [data-panel=search]')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const {animate,ink,Lenis}=window.RMFX
 if(search){
  const hint=document.createElement('kbd')
  hint.textContent='/'
  search.append(hint)
  search.setAttribute('aria-keyshortcuts','/ Control+k Meta+k')
  document.addEventListener('keydown',e=>{
   if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!$('dialog[open]')){
    e.preventDefault();search.focus();search.click()
   }
  })
 }
 // Keep anchors, touch gestures and form controls native.
 let smooth
 const mouse=matchMedia('(pointer:fine) and (min-width:1024px)')
 function wheel(){
  smooth?.destroy()
  smooth=null
  if(!reduced.matches&&mouse.matches&&$('.intro9,.v8-info,.service-page,main.lp')){
   smooth=new Lenis({autoRaf:true,lerp:.18,prevent:n=>!!$('dialog[open]')||n.matches('input,select,textarea,dialog,[data-lenis-prevent]')})
  }
 }
 wheel()
 mouse.addEventListener('change',wheel)
 reduced.addEventListener('change',wheel)
 window.addEventListener('pagehide',()=>smooth?.destroy())
 window.addEventListener('pageshow',e=>{if(e.persisted)wheel()})
 if(panel){
  new MutationObserver(()=>{
   const frame=panel.querySelector('.rm-frame')
   if(frame && panel.dataset.view==='explore'){
    const packs=$('.rm-links a[href^="packages"]')
    if(packs)frame.querySelector('.rm-actions')?.prepend(packs.cloneNode(true))
   }
   if(panel.open&&frame&&!reduced.matches){
    animate(frame,{opacity:[.5,1],transform:['translateY(12px)','translateY(0px)']},{duration:.24,ease:[.22,.75,.22,1]})
   }
  }).observe(panel,{childList:true,attributes:true,attributeFilter:['open']})
 }
 const tabs=$('#rm-top')
 if(tabs)new MutationObserver(()=>{
  if(!reduced.matches)ink([...tabs.children],{translateX:[12,0],opacity:[.45,1],duration:340,delay:(_,i)=>i*38,ease:'out(3)'})
 }).observe(tabs,{childList:true})
 if(!$('.intro9')||!window.gsap||!window.ScrollTrigger)return
 gsap.registerPlugin(ScrollTrigger)
 gsap.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{
  gsap.from('.copy9>*',{y:15,opacity:.2,duration:.57,stagger:.054,ease:'power3.out'})
  gsap.from('.mark9',{scale:.94,duration:.85,ease:'power3.out'})
  document.querySelectorAll('.v9-home .rm-area,.v9-home .rm-end').forEach(section=>{
   gsap.from(section,{y:22,duration:.56,ease:'power3.out',scrollTrigger:{trigger:section,start:'top 96%',once:true}})
  })
  document.querySelectorAll('.rm-routes img').forEach(img=>{
   gsap.fromTo(img,{objectPosition:'68% 15%'},{objectPosition:'68% 78%',ease:'none',scrollTrigger:{trigger:img.parentElement,start:'top bottom',end:'bottom top',scrub:true}})
  })
 })
})()
