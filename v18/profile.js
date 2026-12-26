(() => {
 const panel=document.querySelector('#account')
 const online=document.querySelector('.ac13 .ac-online')
 if(!panel||!online)return
 const ru=document.documentElement.lang==='ru', t=(a,b)=>ru?a:b
 const suffix=t('.html','-en.html')
 const host='https://rivetmint-production.up.railway.app/desk'+suffix+'#account'
 const guest=location.hostname==='wwfot.github.io'
 const plugins=[
  ['supply','MintSupply','0.6.0-beta',t('Скупщик ресурсов','Resource trader')],
  ['welcome','MintWelcome','1.0.0',t('Приветствие при входе','Join messages')],
  ['links','MintLinks','1.0.0',t('Ссылки сервера','Server links')],
  ['coords','MintCoords','1.0.0',t('Обмен координатами','Share coordinates')]
 ]
 const $=s=>panel.querySelector(s)
 const click=t('Войти или зарегистрироваться','Sign in or register')
 const note=online.nextElementSibling
 const draftLink=document.createElement('a')
 draftLink.href='#account'
 draftLink.textContent=t('Профиль и вход →','Profile and sign-in →')
 if(!guest)online.before(draftLink)
 panel.innerHTML=`
 <div class="p18-main">
  <div class="p18-head"><img alt="" width="44" height="44" src="assets/icon.svg"><h2>${t('Мой профиль','My profile')}</h2></div>
  ${guest?`<p>${t('Войдите на сервере RivetMint, чтобы сохранять плагины и следить за заявками. Черновики из этого браузера можно перенести через резервную копию.','Sign in on the RivetMint server to save plugins and track requests. Transfer local drafts using a backup file.')}</p>
   <a class="p18-primary" href="${host}" referrerpolicy="no-referrer">${click} ↗︎</a>
   <a class="p18-link" href="#plans">${t('Перенести черновики','Transfer drafts')} →</a>`:
   `<div class="p18-social"></div><output role="status" class="p18-login"></output>
    <div class="p18-settings" hidden>
     <form><label>${t('Отображаемое имя','Display name')}<input name="display" maxlength="60" autocomplete="nickname"></label>
     <label>${t('Контакт для заявок','Request contact')}<input name="contact" maxlength="160" placeholder="@username / email" autocapitalize="none" spellcheck="false"></label>
     <button class="p18-primary">${t('Сохранить профиль','Save profile')}</button></form>
     <div class="p18-links"><a href="#orders">${t('Заявки и поддержка','Requests & support')} →</a><a href="#plans">${t('Черновики','Drafts')} →</a></div>
     <div class="p18-security"><h3>${t('Безопасность','Security')}</h3>
      <p></p><button type="button" class="p18-revoke">${t('Выйти на других устройствах','Sign out other devices')}</button>
     </div>
    </div><output role="status" class="p18-result"></output>`}
 </div>
 <div class="p18-lib">
  <h2>${t('Библиотека плагинов','Plugin library')}</h2>
  <p>${t('Бесплатные плагины можно скачать без входа.','Download free plugins without signing in.')}</p>
  ${plugins.map(([id,title,version,desc])=>`
  <div class="p18-item">
    <a class="p18-info" href="${id==='supply'?'supply'+suffix:'shop'+suffix+'#'+id}">
     ${id==='supply'?'<svg aria-hidden="true" viewBox="0 0 32 32"><path fill="#392917" d="M2 7h28v21H2z"/><path fill="#df9429" d="M4 9h24v5H4zm0 7h24v10H4z"/><path fill="#985a14" d="M6 17h20v7H6z"/><path fill="#f3faff" d="M14 13h4v6h-4z"/></svg>':'<img width="58" height="58" src="shop/'+id+'.webp" alt="">'}
     <span><b>${title} <span aria-hidden="true">↗︎</span>︎</b><small>${desc} · ${version}</small></span>
    </a>
    <div class="p18-actions">
     <button type="button" data-star="${id}" hidden aria-label="${t('Сохранить','Save')} ${title}" aria-pressed="false">
      <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6 3H18V21L12 17L6 21Z"/></svg>
     </button>
     <a download href="shop/${title}-${version}.zip" aria-label="${t('Скачать','Download')} ${title} ZIP">↓ ZIP</a>
    </div>
  </div>`).join('')}
  <output role="status"></output><a class="p18-link" href="shop${suffix}">${t('Все плагины и версии','All plugins & versions')} →</a>
 </div>`
 if(guest)return
 $('.p18-social').before(online)
 const status=$('.p18-login')
 new MutationObserver(()=>{status.textContent=note.textContent}).observe(note,{childList:true})
 const settings=$('.p18-settings'),form=settings.querySelector('form')
 const stars=Array.from(panel.querySelectorAll('[data-star]'))
 const result=$('.p18-result'),lib=$('.p18-lib output'),revoke=$('.p18-revoke')
 let owner='',profile={},busy=false
 function sessions(count){
  $('.p18-security p').textContent=t('Активные сеансы — ','Active sessions — ')+count
  revoke.hidden=count<=1
 }
 function sync(){
  for(const star of stars){
   star.hidden=!owner
   star.setAttribute('aria-pressed',String(!!profile.plugins?.includes(star.dataset.star)))
  }
 }
 window.addEventListener('rm:account',({detail:data})=>{
  const editing=owner&&owner===data.name&&form.dataset.changed
  owner=data.name
  profile=data.profile||{}
  settings.hidden=!owner
  if(!owner&&online.querySelector(':scope > button')){
   online.replaceChildren()
   window.dispatchEvent(new Event('rm:refreshAccount'))
  }
  result.textContent=lib.textContent=''
  $('.p18-social').replaceChildren()
  sync()
  if(!editing){
   form.elements.display.value=profile.display||''
   form.elements.contact.value=profile.contact||''
   delete form.dataset.changed
  }
  if(owner){
   sessions(data.sessionCount||1)
   $('.p18-lib p').textContent=t('Отмечайте нужные плагины закладкой. Выбор сохранится в аккаунте.','Bookmark plugins to save your selection to this account.')
   return
  }
  $('.p18-lib p').textContent=t('Бесплатные плагины можно скачать без входа.','Download free plugins without signing in.')
  for(const id of ['discord','telegram']){
   if(!data.providers?.includes(id))continue
   const a=document.createElement('a')
   a.href='api/social/'+id+'?lang='+t('ru','en')
   a.textContent=t('Войти через ','Continue with ')+(id==='discord'?'Discord':'Telegram')
   $('.p18-social').append(a)
  }
 })
 form.oninput=()=>{form.dataset.changed='true';result.textContent=''}
 async function submit(action,next,output,success){
  if(busy||!owner)return
  const name=owner
  busy=true
  const controls=[...stars,revoke,...form.elements]
  controls.forEach(el=>el.disabled=true)
  output.textContent=t('Сохраняем…','Saving…')
  try{
   const response=await fetch('api/account/'+action,{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({...next,owner:name}),signal:AbortSignal.timeout(15000)
   })
   if(owner!==name)return
   if(response.status===401){
    window.dispatchEvent(new Event('rm:refreshAccount'))
    throw Error()
   }
   if(!response.ok)throw Error()
   if(action==='revoke')sessions(1)
   else{
    profile=next
    sync()
    if(output===result){
     delete form.dataset.changed
     window.dispatchEvent(new CustomEvent('rm:profile',{detail:next}))
    }
   }
   output.textContent=success
  }catch{
   if(owner===name)output.textContent=t('Не удалось сохранить. Проверьте соединение и повторите.','Could not save. Check your connection and retry.')
  }finally{busy=false;controls.forEach(el=>el.disabled=false)}
 }
 form.onsubmit=e=>{
  e.preventDefault()
  submit('profile',{display:form.elements.display.value.trim(),contact:form.elements.contact.value.trim(),plugins:profile.plugins||[]},result,t('Профиль сохранён.','Profile saved.'))
 }
 revoke.onclick=()=>submit('revoke',{},result,t('Остальные сеансы завершены.','Other sessions closed.'))
 for(const star of stars)star.onclick=()=>{
  const selected=new Set(profile.plugins||[]),id=star.dataset.star
  const remove=selected.delete(id)
  if(!remove)selected.add(id)
  submit('profile',{...profile,plugins:[...selected]},lib,remove?t('Закладка удалена.','Bookmark removed.'):t('Закладка сохранена.','Bookmark saved.'))
 }
})()
