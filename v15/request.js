(()=>{
 const ru=document.documentElement.lang==='ru',t=(a,b)=>ru?a:b
 const pages='https://wwfot.github.io'
 const live='https://rivetmint-production.up.railway.app'
 const desk=(ru?'desk':'desk-en')+'.html'
 const target=location.origin===pages?live:location.origin
 const route=new URL(desk+'?compose=1#orders',target===live?live+'/':location.href)
 if(location.origin===pages)route.searchParams.set('pages','1')
 // Transfer only to the tab we opened. No brief in the URL or persistent storage.
 window.rmReview=(text,report)=>{
  if(text.length>24000)return report(t('Сократите текст до 24 000 символов.','Shorten the brief to 24,000 characters.'))
  const fallback=()=>report(t('Не удалось открыть форму. Скопируйте текст и откройте «Заявки и поддержка» вручную.','Could not open the form. Copy your brief and open Requests & support manually.'))
  const tab=window.open(route.href,'_blank')
  if(!tab)return fallback()
  const finish=()=>{clearTimeout(timer);removeEventListener('message',send)}
  function send(e){
   if(e.source!==tab||e.origin!==target||e.data!=='rm15-ready')return
   finish()
   tab.postMessage({kind:'rm15-review',text},target)
   report(t('Проверьте текст в новой вкладке. Заявка ещё не отправлена.','Review the new tab. Your enquiry has not been submitted yet.'))
  }
  const timer=setTimeout(()=>{finish();fallback()},25000)
  addEventListener('message',send)
  report(t('Открываем форму…','Opening the form…'))
 }
 window.rmReceive=callback=>{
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
   callback(value)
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
