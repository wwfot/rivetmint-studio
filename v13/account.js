(()=>{
 const root=document.querySelector('#plans')
 if(!root||!window.rmPlans)return
 const ru=document.documentElement.lang==='ru',t=(a,b)=>ru?a:b
 const box=document.createElement('div')
 box.className='ac13'
 root.querySelector('.pl-list').before(box)
 box.innerHTML=`<div class="ac-tools"><button data-download>${t('↓ Резервная копия','↓ Backup')}</button><button data-import>${t('↑ Импорт','↑ Import')}</button><input type="file" accept=".json" hidden></div>
 <small>${t('JSON содержит черновики и выбранные услуги без настроек конфигуратора. Импорт добавляет новые варианты без замены сохранённых.','The JSON file includes drafts and services without planner settings. Import adds new versions without replacing saved ones.')}</small>
 <div class="ac-online"></div><output role="status"></output>`
 if(location.hostname==='wwfot.github.io'){
  const link=document.createElement('a')
  link.className='rm-primary'
  link.href='https://rivetmint-production.up.railway.app/'+(ru?'desk':'desk-en')+'.html#account'
  link.textContent=t('Войти или зарегистрироваться →','Sign in or register →')
  link.referrerPolicy='no-referrer'
  const info=document.createElement('p')
  info.textContent=t('Аккаунты и заявки работают на сервере RivetMint. Чтобы перенести местные черновики, скачайте резервную копию здесь и импортируйте её после перехода.','Accounts and requests are hosted on the RivetMint server. Download a backup here and import it there to move your local drafts.')
  box.prepend(link,info)
 }
 const find=s=>box.querySelector(s),note=find('output'),online=find('.ac-online'),file=find('input')
 const copies=document.createElement('div')
 copies.className='ac-copies'
 box.append(copies)
 const show=s=>note.textContent=s
 const error=t('Не удалось выполнить действие. Проверьте файл, соединение и доступ к хранилищу.','Could not complete the action. Check the file, connection and browser storage.')
 const valid=d=>d&&typeof d.id==='string'&&/^[a-f0-9-]{36}$/.test(d.id)&&['mc','biz'].includes(d.group)&&
 ['name','doc','text'].every((k,i)=>typeof d[k]==='string'&&d[k].length>0&&d[k].length<=[70,36000,700][i])&&
 [d.rub,d.eur,d.date].every(n=>Number.isSafeInteger(n)&&n>=0)&&d.date<8640000000000000&&
 Array.isArray(d.ids)&&d.ids.length>0&&d.ids.length<=43&&new Set(d.ids).size===d.ids.length&&d.ids.every(id=>RMPortal.byKey.get(id)?.group===d.group)
 function restore(items){
  if(!Array.isArray(items)||!items.every(valid))throw Error()
  const drafts=rmPlans.load(),seen=new Set(drafts.map(d=>d.id))
  for(const item of items)if(!seen.has(item.id)){
   seen.add(item.id);drafts.push(item)
  }
  if(drafts.length>40)return show(t('Недостаточно места. Лимит — 40 черновиков.','Not enough space. Limit of 40 drafts.'))
  const count=drafts.length-rmPlans.load().length
  if(count){
   localStorage.setItem('rm.architect.v1',JSON.stringify(drafts))
   window.dispatchEvent(new CustomEvent('rm:drafts'))
  }
  show(t('Добавлено черновиков — ','Drafts added — ')+count)
 }
 find('[data-download]').onclick=()=>{
  try{
   const drafts=rmPlans.load()
   const services=rmStore.all().filter(id=>RMPortal.byKey.has(id))
   if(!drafts.length&&!services.length)return show(t('Выберите услуги или сохраните черновик.','Select services or save a draft first.'))
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'rm13',drafts,services})],{type:'application/json'}))
   a.download='RivetMint-drafts.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
   show(t('Храните файл в безопасном месте.','Keep your backup private.'))
  }catch{show(error)}
 }
 find('[data-import]').onclick=()=>file.click()
 file.onchange=async()=>{
  try{
   const f=file.files[0];if(!f)return
   if(f.size>5000000)throw Error()
   const data=JSON.parse(await f.text())
   if(data.format!=='rm13')throw Error()
   const ids=data.services??[]
   if(!Array.isArray(ids)||ids.length>160||!ids.every(id=>RMPortal.byKey.has(id)))throw Error()
   restore(data.drafts)
   if(ids.length){
    rmStore.save([...rmStore.all(),...ids])
    show(note.textContent+t(' Услуг в файле — ',' Services in file — ')+ids.length)
   }
  }catch{show(error)}finally{file.value=''}
 }
 let pending=false
 async function run(fn){
  if(pending)return
  pending=true;show(t('Загрузка…','Loading…'))
  try{await fn();show('')}catch(e){
   show(({invalidCode:t('Проверьте логин и одноразовый код.','Check your username and recovery code.'),401:t('Проверьте логин и пароль или войдите заново.','Check your credentials or sign in again.'),409:t('Логин занят, черновик уже сохранён или достигнут лимит.','Username taken, duplicate draft or limit reached.'),429:t('Слишком много попыток. Попробуйте позже.','Too many attempts. Try later.')})[e.status]||error)
  }finally{pending=false}
 }
 async function api(path='',data){
  const res=await fetch('api/account'+path,{cache:'no-store',signal:AbortSignal.timeout(15000),...data&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}})
  if(!res.ok)throw Object.assign(Error(),{status:res.status})
  return res.json()
 }
 function action(el,text,fn){
  const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;el.append(b)
 }
  function recovery(name,exists){
  const panel=document.createElement('details')
  panel.className='ac-recovery'
  const title=name?(exists?t('Заменить код восстановления','Replace recovery code'):t('Создать код восстановления','Create a recovery code')):t('Забыли пароль?','Forgot your password?')
  panel.innerHTML=`<summary>${title}</summary><small>${name?t('Сохраните одноразовый код в менеджере паролей. Новый код отменит предыдущий.','Keep the single-use code in a password manager. A new code replaces the old one.'):t('Введите код, который вы сохранили в аккаунте. После смены пароля все устройства выйдут из аккаунта.','Use the code you saved in your account. Resetting signs you out on all devices.')}</small>
  <form>
  <label ${name?'hidden':''}>${t('Логин','Username')}<input name="login" required autocomplete="username" autocapitalize="none" maxlength="32"></label>
  ${name?'':`<label>${t('Код восстановления','Recovery code')}<input name="code" required autocomplete="off" autocapitalize="none" spellcheck="false"></label>`}
  <label>${name?t('Текущий пароль','Current password'):t('Новый пароль от 12 символов','New password, 12+ characters')}<input name="password" required type="password" minlength="12" maxlength="128" autocomplete="${name?'current':'new'}-password"></label>
  <button>${name?t('Получить код','Generate code'):t('Сменить пароль','Reset password')}</button></form>`
  online.append(panel)
  const form=panel.querySelector('form'),fields=form.elements
  fields.login.value=name||''
  form.onsubmit=e=>{
   e.preventDefault()
   run(async()=>{
    let result
    try{
     result=await api(name?'/recovery':'/reset',{name:fields.login.value,password:fields.password.value,code:fields.code?.value.trim()})
    }catch(err){
     if(!name&&err.status===401)err.status='invalidCode'
     throw err
    }
    fields.password.value=''
    if(!name){
     const login=fields.login.value
     panel.open=false;form.reset()
     const main=online.querySelector('form')
     main.elements.user.value=login;main.elements.pass.value=''
     const success=document.createElement('p')
     success.role='status'
     success.textContent=t('Пароль изменён. Войдите и создайте новый код восстановления.','Password changed. Sign in and generate a new recovery code.')
     main.before(success);main.elements.pass.focus()
     return
    }
    panel.open=true
    panel.innerHTML=`<summary>${t('Код готов','Code ready')}</summary><label>${t('Сохраните сейчас. Код показывается один раз.','Save now. This code is shown only once.')}<input readonly autocomplete="off" spellcheck="false"></label>`
    const input=panel.querySelector('input')
    input.value=result.code
    input.onclick=()=>input.select()
    action(panel,t('Скопировать','Copy'),async()=>{
     input.select()
     try{await navigator.clipboard.writeText(input.value);show(t('Скопировано','Copied'))}
     catch{show(t('Скопируйте выделенный код вручную.','Copy the selected code manually.'))}
    })
    action(panel,t('Я сохранил код','I saved the code'),()=>{input.value='';panel.remove();run(refresh)})
   })
  }
 }
 async function refresh(){
  const state=await api(),{name,drafts,hasRecovery,social}=state
  window.dispatchEvent(new CustomEvent('rm:account',{detail:state}))
  copies.replaceChildren()
  online.replaceChildren()
  if(!name){
   online.innerHTML=`<h3>${t('Вход в RivetMint','Sign in to RivetMint')}</h3>
   <small><a target="_blank" rel="noopener" href="${t('terms.html','terms-en.html')}">${t('Правила сайта','Website terms')} ↗</a> · <a target="_blank" rel="noopener" href="${t('data.html','data-en.html')}">${t('Политика обработки данных','Privacy policy')} ↗</a></small>
   <form><label>${t('Логин','Username')}<input name="user" autocapitalize="none" required pattern="[a-zA-Z0-9_\\-]{3,32}" placeholder="studio_01" autocomplete="username"></label>
   <label>${t('Пароль','Password')}<input name="pass" required type="password" minlength="12" maxlength="128" autocomplete="current-password"></label>
   <button>${t('Войти','Sign in')}</button><button type="button" data-signup aria-expanded="false">${t('Создать аккаунт','Register')}</button>
   <div class="signup-details" hidden>
   <small>${t('До проверки локализации данных для РФ не вводите персональные данные.','Until Russian data localization is verified, do not enter personal information.')}</small>
   <label><input disabled required name="accountConsent" type="checkbox"><span>${t('Даю','I give')} <a target="_blank" rel="noopener" href="${t('signup-rm24.html','signup-rm24-en.html')}">${t('согласие на обработку данных при регистрации','consent to process my account data')} ↗</a></span></label>
   <button value="register">${t('Подтвердить регистрацию','Confirm registration')}</button></div></form>
   <small>${t('Логин — 3–32 латинские буквы, цифры, дефис или подчёркивание. Пароль от 12 символов. После входа создайте код восстановления.','Username — 3–32 letters, digits, hyphens or underscores. Minimum 12 password characters. Create a recovery code after signing in.')}</small>`
   const form=online.querySelector('form')
   const toggle=form.querySelector('[data-signup]'),extra=form.querySelector('.signup-details')
   const signIn=form.querySelector('button'),consent=form.elements.accountConsent
   toggle.onclick=()=>{
    extra.hidden=!extra.hidden
    consent.disabled=extra.hidden
    consent.checked=false
    signIn.hidden=signIn.disabled=!extra.hidden
    toggle.setAttribute('aria-expanded',String(!extra.hidden))
    toggle.textContent=extra.hidden?t('Создать аккаунт','Register'):t('Вернуться ко входу','Back to sign in')
    form.elements.pass.autocomplete=extra.hidden?'current-password':'new-password'
    if(!extra.hidden)consent.focus()
   }
   form.onsubmit=e=>{
    e.preventDefault()
    const path=extra.hidden?'/login':'/register'
    run(async()=>{await api(path,{name:form.elements.user.value,password:form.elements.pass.value,...(path==='/register'?{consent:consent.checked,consentVersion:'account-rm24'}:{})});await refresh()})
   }
   recovery()
   return
  }
  const header=document.createElement('h3');header.textContent=name;online.append(header)
  action(online,t('Обновить','Refresh'),()=>run(refresh))
  action(online,t('Выйти','Sign out'),()=>run(async()=>{await api('/logout',{});online.replaceChildren();copies.replaceChildren();window.dispatchEvent(new CustomEvent('rm:account',{detail:{name:null}}));await refresh()}))
  const hint=document.createElement('p')
  hint.textContent=t('Сохраните нужные черновики в аккаунте, чтобы открыть их на другом устройстве. После выхода местные копии останутся в браузере.','Save drafts to your account to open them on another device. Local copies stay in this browser after sign-out.')
  if(!social)recovery(name,hasRecovery)
  copies.append(hint)
  const row=title=>{
   const div=document.createElement('div');div.className='ac-row'
   const label=document.createElement('b');label.textContent=title;div.append(label);copies.append(div);return div
  }
  for(const d of drafts.filter(valid)){
   const r=row(d.name)
   action(r,t('На устройство','Save locally'),()=>{try{restore([d])}catch{show(error)}})
   action(r,t('Удалить из аккаунта','Remove from account'),()=>{
    if(confirm(t('Удалить серверную копию?','Delete server copy?')))run(async()=>{await api('/remove',{id:d.id,owner:name});await refresh()})
   })
  }
  for(const plan of rmPlans.load().filter(d=>valid(d)&&!drafts.some(p=>p.id===d.id))){
   action(row(plan.name),t('В аккаунт','Upload'),()=>run(async()=>{await api('/save',{id:plan.id,plan,owner:name});await refresh()}))
  }

 }
 if(location.hostname==='wwfot.github.io')return
 document.addEventListener('DOMContentLoaded',()=>{
 fetch('api/status.json',{cache:'no-store',signal:AbortSignal.timeout(10000)}).then(r=>r.json()).then(status=>{
  if(status.workspace===true){
   run(refresh)
   window.addEventListener('rm:refreshAccount',()=>run(refresh))
   window.addEventListener('pageshow',e=>{if(e.persisted){online.replaceChildren();run(refresh)}})
   document.addEventListener('visibilitychange',()=>{if(!document.hidden&&online.querySelector('h3')&&!online.querySelector('form:not(details form)')&&!online.querySelector('details[open],input[readonly]'))run(refresh)})
  }else show(error)
 }).catch(()=>show(error))
 },{once:true})
})()
