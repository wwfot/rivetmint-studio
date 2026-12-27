(() => {
'use strict'
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const current=()=>document.body.classList.contains('home')&&!!$('.hero')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
// The button and the ring share a single origin. Only the water carries the effect.
function onWater(e){
 if(reduce.matches||playing||!current())return
 const target=e.target.closest('.paths a')
 if(!target||target.contains(e.relatedTarget)||e.pointerType==='touch')return
 const lake=$('.stage'),link=target.getBoundingClientRect()
 const circle=document.createElement('span')
 circle.className='ripple';circle.style.left=Math.max(link.left,Math.min(e.clientX,link.right))+'px'
 circle.style.top=link.top+'px';circle.onanimationend=()=>circle.remove();lake.appendChild(circle)
}
document.addEventListener('pointerover',onWater)

/* Reveal the scene only once its background and fonts are ready. */
const plate=$('#pre'),reel=$('#reel'),pin=$('#pin'),sig=$('.sig'),symbol=$('#rivet'),echo=$('#echo'),echo2=$('#echo2'),skip=$('#skip')
const step=(ms,a,b)=>Math.max(0,Math.min(1,(ms-a)/(b-a)))
const out=t=>1-(1-t)**3, smooth=t=>t*t*(3-2*t)
let geom=null,cycle=0,playing=false,readyToPlay=false
function prepare(){
 plate.hidden=false;reel.inert=true;reel.setAttribute('aria-hidden','true')
 const box=sig.getBoundingClientRect()
 const x=box.left+box.width*.355469,y=box.top+box.height*.517578
 geom={x,y,span:Math.hypot(Math.max(innerWidth-x,x),Math.max(innerHeight-y,y)),path:Math.min(140,box.height*1.25)}
 echo.style.left=echo2.style.left=x+'px';echo.style.top=echo2.style.top=y+'px'
 document.body.style.overflow='hidden'
}
function end(){
 cancelAnimationFrame(cycle);playing=false
 plate.hidden=true;reel.inert=false;reel.removeAttribute('aria-hidden');reel.style.clipPath=''
 document.body.style.overflow=''
 for(const e of $$('.type,.paths,.stage')){e.style.transform=e.style.opacity=''}
}
function frame(t){
 if(t>=1660)return end()
 if(!current())return end()
 if(plate.hidden||!geom)prepare()
 const {x,y,path,span}=geom
 const hold=step(t,0,290),fall=step(t,170,490),hit=step(t,490,700),wash=smooth(step(t,685,925)),radius=smooth(step(t,790,1540))
 symbol.style.opacity=.15+.85*out(hold)
 symbol.style.transform='translateY('+((1-out(hold))*5)+'px)'
 pin.style.transform='translateY('+(-path*(1-fall*fall)-6*Math.sin(hit*Math.PI)*(1-hit))+'px) scale('+(1+.9*(1-fall))+')'
 sig.style.opacity=1-wash
 for(const [el,duration,offset] of [[echo,830,0],[echo2,745,100]]){
   const f=step(t,490+offset,490+duration+offset)
   el.style.width=2*(out(f)*span*.63+3)+'px'
   el.style.opacity=f===0?0:1-f
   el.style.transform='translate(-50%,-50%) scaleY('+(.54+.46*f)+')'
 }
 $('#pre>span').style.opacity=skip.style.opacity=1-smooth(step(t,555,800))
 skip.disabled=t>805
 if(radius>0){
   reel.removeAttribute('aria-hidden')
   reel.style.clipPath='circle('+Math.ceil(span*radius)+'px at '+x+'px '+y+'px)'
   const alpha=out(step(t,850,1420)),legs=out(step(t,1120,1650))
   $('.stage').style.transform='scale('+(1.038-.038*out(step(t,790,1630)))+')'
   $('.type').style.transform='translate(-50%,'+((1-alpha)*22)+'px)'
   $('.paths').style.transform='translateY('+((1-legs)*24)+'px)'
   $('.type').style.opacity=alpha;$('.paths').style.opacity=legs
 }else reel.setAttribute('aria-hidden','true')
}
function start(replay=false){
 if(!current()||(reduce.matches&&!replay))return end()
 if(reduce.matches&&replay){
  prepare();frame(690);skip.disabled=false;setTimeout(end,700);return
 }
 cancelAnimationFrame(cycle);playing=true
 prepare();frame(0)
 const begin=performance.now()
 let waited=0
 function tick(now){
  if(!playing)return
  const age=now-begin
  if(age>2600||!current())return end()
  if(!readyToPlay&&age>490)waited=age-490
  frame(age-waited)
  if(playing)cycle=requestAnimationFrame(tick)
 }
 cycle=requestAnimationFrame(tick)
}
skip.onclick=end
window.addEventListener('keydown',e=>{if(playing&&['Escape','Enter',' '].includes(e.key)){e.preventDefault();end()}})
window.addEventListener('resize',()=>{if(!plate.hidden)end()})
if(current()){
 const picture=new Image();picture.src=getComputedStyle($('.backdrop')).backgroundImage.slice(5,-2)
 Promise.allSettled([document.fonts.ready,picture.decode()]).then(()=>{readyToPlay=true})
}else readyToPlay=true
if(current()&&!reduce.matches){
 let seen=false
 try{seen=sessionStorage.getItem('rm.shores.seen')==='yes';sessionStorage.setItem('rm.shores.seen','yes')}catch{}
 if(!seen)start()
}

window.shoreIntro={play:start,stop:end}
})()
