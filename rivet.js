import {cases,services,demos} from './content.js'
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const choose=(arr,n)=>arr.forEach((b,j)=>b.setAttribute('aria-pressed',j===n))
function reveal(el){
 if(reduced.matches||!el.animate)return
 return el.animate([{clipPath:'polygon(0 0,0 0,0 100%,0 100%)'},{clipPath:'polygon(0 0,115% 0,100% 100%,0 100%)'}],{duration:480,easing:'cubic-bezier(.22,.7,.25,1)'})
}
const scenes=all('.scene')
for(const scene of scenes){
 const index=Number(scene.dataset.index),buttons=[...scene.querySelectorAll('button')]
 buttons.forEach((btn,i)=>btn.onclick=()=>{
  choose(buttons,i)
  const [,first,last,art]=demos[index][i]
  const image=scene.querySelector('img')
  if(!index){
    image.srcset=(i?'assets/valley-s.webp':'assets/peak-s.webp')+' 800w, '+art+' 1600w'
    image.src=art
    image.alt=i?'Мельница в горной долине':'Горная крепость в Minecraft'
  }
  scene.classList.toggle('changed',!!i)
  const stats=scene.querySelector('.stats')
  stats.firstElementChild.textContent=first
  stats.lastElementChild.textContent=last
  if(!reduced.matches)stats.animate([{opacity:.25,transform:'translateY(4px)'},{opacity:1,transform:'none'}],230)
 })
}
function storage(key,value){
 try{
 if(value===undefined)return JSON.parse(sessionStorage.getItem('rm.'+key))
 sessionStorage.setItem('rm.'+key,JSON.stringify(value))
 }catch{}
}
if($('#home')){
 let current=0
 all('.flips button').forEach(button=>button.onclick=()=>{
  const previous=scenes[current]
  current=1-current
  const active=scenes[current]
  active.getAnimations().forEach(a=>a.cancel())
  active.removeAttribute('aria-hidden')
  active.inert=false
  active.hidden=false
  previous.inert=true
  previous.setAttribute('aria-hidden','true')
  const animation=reveal(active)
  if(animation)animation.onfinish=()=>{if(previous.inert)previous.hidden=true}
  else previous.hidden=true
  $('.flips span').textContent='0'+(current+1)+' / 02'
 })
 const menu=$('#menu'), trigger=$('.burger')
 trigger.onclick=()=>{menu.showModal();trigger.setAttribute('aria-expanded','true')}
 menu.onclick=e=>{if(e.target===menu||e.target.closest('button,a'))menu.close()}
 menu.onclose=()=>{trigger.setAttribute('aria-expanded','false');trigger.focus({preventScroll:true})}
 const tabs=all('.filters button'),items=all('.case')
 function filter(i){
  choose(tabs,i)
  items.forEach((el,j)=>el.hidden=!!i&&i!==j+1)
  $('.works').classList.toggle('solo',!!i)
 }
 tabs.forEach((tab,i)=>tab.onclick=()=>filter(i))
 const save=()=>{
  const state={filter:tabs.findIndex(b=>b.ariaPressed==='true'),scroll:scrollY}
  history.replaceState(state,'')
  storage('work',state)
 }
 items.forEach(item=>item.onclick=save)
 const url=new URL(location.href)
 const state=url.searchParams.has('back')?storage('work'):history.state
 if(state?.filter>=0){
  filter(state.filter)
  if(url.searchParams.has('back')){
   history.replaceState(state,'',url.pathname)
   document.fonts.ready.then(()=>{items.find(el=>!el.hidden).focus({preventScroll:true});scrollTo(0,state.scroll)})
  }
 }
 const buttons=all('.steps button')
 buttons.forEach((button,i)=>button.onclick=()=>{
   choose(buttons,i)
   all('.steps p').forEach((el,j)=>el.hidden=i!==j)
   all('.sheet>div').forEach((el,j)=>el.hidden=i!==j)
   reveal(all('.sheet>div')[i])
 })
 const form=$('form'),{category,service,task,contact}=form.elements
 const output=$('.output'),result=$('textarea[readonly]'),copy=$('.output button'),status=$('[role=status]')
 function pick(item){
  category.value=item.category
  service.value=item.name
  output.hidden=true
 }
 category.onchange=()=>{if(services.some(s=>s.name===service.value&&s.category!==category.value))service.value=''}
 all('[data-service]').forEach(a=>a.onclick=()=>pick(services[a.dataset.service]))
 const origin=cases.find(c=>c.id===url.searchParams.get('project'))
 if(origin)pick(services.find(s=>s.name===origin.service))
 function validate(field,show){
  const invalid=show&&!field.value.trim()
  field.setAttribute('aria-invalid',invalid)
  $('#'+field.name+'Error').textContent=invalid?(field===task?'Опишите задачу хотя бы в двух словах.':'Укажите почту или ник для ответа.'):''
  return !invalid
 }
 form.oninput=e=>{
  if([task,contact].includes(e.target))validate(e.target,false)
  output.hidden=true
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const wrong=[task,contact].filter(f=>!validate(f,true))
  if(wrong.length){wrong[0].focus();return}
  result.value=['Направление — '+category.value,service.value.trim()?'Услуга — '+service.value.trim():'','Задача — '+task.value.trim(),'Контакт — '+contact.value.trim()].filter(Boolean).join('\n')
  output.hidden=false
  status.textContent='Отправьте этот текст в Discord.'
  result.focus()
 }
 copy.onclick=async()=>{
  if(copy.disabled)return
  copy.disabled=true
  try{
   await navigator.clipboard.writeText(result.value)
   status.textContent='Скопировано. Теперь отправьте текст в Discord.'
  }catch{
   status.textContent='Буфер недоступен. Выделите текст и скопируйте вручную.'
   result.focus();result.select()
  }finally{setTimeout(()=>copy.disabled=false,380)}
 }
}else{
 all('.return').forEach(link=>link.onclick=e=>{
  if(!storage('work')||!document.referrer)return
  const from=new URL(document.referrer)
  if(from.origin===location.origin&&/\/(index.html)?$/.test(from.pathname))link.href='index.html?back=1'
 })
}

// Preserve inbound bookmarks from the earlier catalog.
if ($('#home')) {
 const fragment=location.hash
 if(fragment==='#bundles'){
  const group=['brand','shop','sales','review'].includes(new URLSearchParams(location.search).get('kit'))?'business':'minecraft'
  location.replace(group+'.html'+location.search+fragment)
 }else if(/^#(find-service|cards|video|design|plugins-custom|web|mods|packs|launchers|forums|audit|qa|performance|bots|plugins|request|goal|scope|share|message)$/.test(fragment)){
  location.replace('minecraft.html'+location.search+fragment)
 }else if(fragment==='#expertise'||fragment==='#approach'){
  location.replace(fragment==='#expertise'?'#services':'#studio')
 }
}
