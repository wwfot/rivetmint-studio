(()=>{
'use strict'
const guide=document.querySelector('#guide'),all=guide.querySelector('#guide-all')
const ru=document.documentElement.lang==='ru'
// Keep the guide in the editor so opening a topic never discards changes.
if(document.querySelector('#pro-settings:not([hidden])')){
 const pro=document.querySelector('#mg-pro').content
 for(const key of ['features','setup','commands'])guide.querySelector('#'+key).replaceWith(pro.querySelector('#'+key))
 guide.querySelector('#configure-shop').after(pro.querySelector('#economy'))
 guide.querySelector('#commands').after(pro.querySelector('#ledger'))
}
guide.querySelectorAll('a[href="#player"]').forEach(a=>a.onclick=e=>{
 e.preventDefault()
 document.querySelector('#start-play').click()
})
const sections=Array.from(guide.querySelectorAll('details'))
const expanded=()=>sections.every(d=>d.open)
function update(){
 all.textContent=expanded()?(ru?'Свернуть всё':'Collapse all'):(ru?'Раскрыть всё':'Expand all')
}
all.hidden=false
all.onclick=()=>{
 const open=!expanded()
 sections.forEach(d=>d.open=open)
 update()
}
sections.forEach(d=>d.addEventListener('toggle',update))
function reveal(){
 const target=sections.find(d=>'#'+d.id===location.hash)
 if(!target)return
 target.open=true
 target.scrollIntoView({block:'start',behavior:'instant'})
}
window.addEventListener('hashchange',reveal)
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{
 if(location.hash===a.hash)reveal()
}))
reveal()
const icon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>'
for(const code of guide.querySelectorAll('dt code')){
 const btn=document.createElement('button')
 btn.type='button'
 const label=(ru?'Копировать ':'Copy ')+code.textContent
 btn.title=label;btn.setAttribute('aria-label',label);btn.innerHTML=icon
 let timer
 btn.onclick=async()=>{
  let message
  try{
   await navigator.clipboard.writeText(code.textContent)
   btn.textContent='✓';message=ru?'Скопировано':'Copied'
  }catch{
   const range=document.createRange()
   range.selectNodeContents(code)
   const selection=window.getSelection()
   selection.removeAllRanges();selection.addRange(range)
   btn.textContent='…';message=ru?'Выделено для копирования':'Selected for copying'
  }
  btn.setAttribute('aria-label',message)
  clearTimeout(timer)
  timer=setTimeout(()=>{btn.innerHTML=icon;btn.setAttribute('aria-label',label)},1800)
 }
 code.after(btn)
}
})()
