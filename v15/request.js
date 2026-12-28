(()=>{
 const ru=document.documentElement.lang==='ru',t=(a,b)=>ru?a:b
 const pages='https://wwfot.github.io'
 const live='https://rivetmint-production.up.railway.app'
 const desk=(ru?'desk':'desk-en')+'.html'
 const target=location.origin===pages?live:location.origin
 const route=new URL(desk+'?compose=1#orders',target===live?live+'/':location.href)
 if(location.origin===pages)route.searchParams.set('pages','1')
 // Transfer only to the tab we opened. No brief in the URL or persistent storage.
 window.rmReview=(text,report,snapshot,contact)=>{
  if(text.length>24000)return report(t('Сократите текст до 24 000 символов.','Shorten the brief to 24,000 characters.'),'error')
  const fallback=()=>report(t('Не удалось открыть форму. Скопируйте текст и откройте «Заявки и поддержка» вручную.','Could not open the form. Copy your brief and open Requests & support manually.'),'error')
  const tab=window.open(route.href,'_blank')
  if(!tab)return fallback()
  const finish=()=>{clearTimeout(timer);removeEventListener('message',send)}
  function send(e){
   if(e.source!==tab||e.origin!==target||e.data!=='rm15-ready')return
   finish()
   tab.postMessage({kind:'rm15-review',text,snapshot,contact},target)
   report(t('Проверьте текст в новой вкладке. Заявка ещё не отправлена.','Review the new tab. Your enquiry has not been submitted yet.'),'ready')
  }
  const timer=setTimeout(()=>{finish();fallback()},25000)
  addEventListener('message',send)
  report(t('Открываем форму…','Opening the form…'),'opening')
 }
 // A blocked popup can fall back to a one-use, same-origin tab transfer.
 const transferKey='rm.review.once'
 window.rmInPlace=(text,snapshot)=>{
  if(target!==location.origin||!text||text.length>24000)return false
  try{
   sessionStorage.setItem(transferKey,JSON.stringify({text,snapshot,when:Date.now()}))
   const here=new URL(route)
   here.searchParams.set('compose','tab')
   location.assign(here.href)
   return true
  }catch{return false}
 }
 window.rmReceive=callback=>{
  if(new URLSearchParams(location.search).get('compose')==='tab'){
   let packet
   try{
    packet=JSON.parse(sessionStorage.getItem(transferKey))
    sessionStorage.removeItem(transferKey)
   }catch{}
   history.replaceState(null,'',location.pathname+'#orders')
   if(packet&&Date.now()-packet.when<120000&&typeof packet.text==='string'&&Array.isArray(packet.snapshot?.items))callback(packet.text,packet.snapshot)
   return
  }
  const source=window.opener
  if(!source||new URLSearchParams(location.search).get('compose')!=='1')return
  const origin=location.origin===live&&new URLSearchParams(location.search).has('pages')?pages:location.origin
  function receive(e){
   if(e.source!==source||e.origin!==origin||e.data?.kind!=='rm15-review')return
   const value=e.data.text
   if(typeof value!=='string'||value.length>24000)return
   removeEventListener('message',receive)
   history.replaceState(null,'',location.pathname+'#orders')
   window.opener=null
   const snap=e.data.snapshot
   const catalog=snap?.kind==='catalog-v2'
   const valid=Array.isArray(snap?.items)&&snap.items.length<=160&&snap.items.every(i=>
    i&&typeof i.name==='string'&&((Number.isSafeInteger(i.rub)&&Number.isSafeInteger(i.eur))||
    (catalog&&i.rub===null&&i.eur===null&&i.priceType==='individual')))
   const contact=catalog&&typeof e.data.contact==='string'?e.data.contact.slice(0,160):''
   if(catalog&&(!valid||!snap.items.length||!Array.isArray(snap.project?.references)))return
   callback(value,valid?snap:null,contact)
  }
  addEventListener('message',receive)
  source.postMessage('rm15-ready',origin)
  setTimeout(()=>removeEventListener('message',receive),26000)
 }
})()
for(const [field,copy] of [['message','copy-brief'],['b-text','b-copy'],['rb-result','rb-copy']]){
 const original=document.getElementById(copy)
 if(!original)continue
 const action=document.createElement('button')
 action.type='button'
 action.className='btn'
 action.dataset.review=''
 action.textContent=document.documentElement.lang==='ru'?'Перейти к заявке →':'Review enquiry →'
 const feedback=document.createElement('div')
 feedback.role='status'
 original.parentElement.after(feedback)
 original.before(action)
 action.onclick=()=>window.rmReview(document.getElementById(field).value,s=>feedback.textContent=s)
}
