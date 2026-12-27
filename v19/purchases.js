(()=>{
 const root=document.getElementById('purchases')
 if(!root)return
 const ru=document.documentElement.lang==='ru', t=(a,b)=>ru?a:b
 const link=ru?'desk.html':'desk-en.html'
 const pro=(ru?'supply-pro.html':'supply-pro-en.html')+'#access'
 const hosted=location.hostname==='wwfot.github.io'
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const price=p=>new Intl.NumberFormat(ru?'ru-RU':'en-GB',{style:'currency',currency:p.currency}).format(p.amount/100)
 const date=n=>new Date(n).toLocaleDateString(ru?'ru-RU':'en-GB',{dateStyle:'medium'})
 let generation=0,owner
 root.innerHTML=`<header><h2>${t('Покупки и лицензии','Purchases & licenses')}</h2>
 <a href="${ru?'shop':'shop-en'}.html">${t('Магазин','Shop')} ↗</a></header>
 <div class="p19-list"></div><output role="status"></output>`
 const list=root.querySelector('.p19-list'),status=root.querySelector('output')
 const login=hosted?'https://rivetmint-production.up.railway.app/'+link+'#purchases':'#account'
 function guest(){
  list.innerHTML=`<div class="p19-empty"><h3>${t('Где найти сборку Pro?','Looking for your Pro build?')}</h3>
   <p>${t('Войдите в аккаунт, с которого отправили заявку. Если отправили её как гость, после входа можно привязать заявку по ключу.','Sign in to the account used for your request. Guest requests can be linked with a request key after sign-in.')}</p>
   <a class="rm-primary" href="${login}">${hosted?t('Открыть кабинет RivetMint','Open RivetMint workspace'):t('Войти или зарегистрироваться','Sign in or register')} →</a></div>`
 }
 const claim=`<details class="claim19"><summary>${t('Привязать гостевую заявку','Link a guest request')}</summary>
 <p>${t('Используйте ключ из 43 символов, который вы получили после отправки. Заявка навсегда закрепится за этим аккаунтом.','Use the 43-character key issued after submission. This request will be permanently linked to the current account.')}</p>
 <form><label>${t('Ключ заявки','Request key')}<input type="password" required autocomplete="off" name="key" minlength="43" maxlength="43"></label>
 <button>${t('Привязать','Link request')}</button></form></details>`
 function item(p,i,state){
  const update=p.version&&p.version!==state.current
  return `<article><div><span class="p19-state">${p.revoked?t('Отозвана','Revoked'):update?t('Есть обновление','Update available'):t('Активна','Active')}</span>
   <h3>MintSupply Pro</h3><p>Paper / Purpur 1.21.4 · Java 21 · Vault</p>
   ${p.revoked?'<p>'+date(p.revoked)+'</p>':`<button data-index="${i}">↓ ${t('Скачать','Download')} ${state.current} · ZIP</button>
    <p>${p.downloaded?t('Последняя выдача','Last delivery')+' · '+date(p.downloaded)+' · '+p.version:t('В архиве JAR, конфигурация и инструкция.','Includes JAR, configuration and setup instructions.')}</p>
    <details><summary>SHA-256</summary><code>${state.sha256}</code></details>`}</div>
   <div><b>${price(p)}</b><p>${date(p.issued)} · #${p.ref}</p>
   <strong>${t('Лицензия','License')}</strong><code>${p.license}</code><p>${escape(p.terms)}</p>
   <a href="#orders">${t('Связаться со студией','Contact studio')} →</a></div></article>`
 }
 async function refresh(){
  const rev=++generation
  status.textContent=''
  if(hosted||!owner)return guest()
  list.textContent=t('Проверяем лицензии…','Checking licenses…')
  if(root.hidden)return
  try{
   const r=await fetch('api/purchases',{cache:'no-store',signal:AbortSignal.timeout(12000)})
   if(rev!==generation)return
   if(r.status===401)return guest()
   if(!r.ok)throw Error()
   const data=await r.json()
   if(rev!==generation)return
   const post=(route,body)=>fetch('api/purchases/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,owner:data.owner}),signal:AbortSignal.timeout(20000)})
   list.innerHTML=(data.purchases.length?data.purchases.map((p,i)=>item(p,i,data)).join(''):
    `<div class="p19-empty"><h3>MintSupply Pro</h3>
    <p>${t('Покупок пока нет. Согласуйте условия в заявке. После подтверждения оплаты студией здесь появятся лицензия и сборка.','No purchases yet. Agree on terms in your request. Your license and build will appear when the studio confirms payment.')}</p>
    <a class="rm-primary" href="${pro}">${t('Условия Pro','Pro details')} ↗</a> <a href="#orders">${t('Мои заявки','My requests')} →</a></div>`)+claim
   list.querySelector('form').onsubmit=async e=>{
    e.preventDefault()
    const form=e.target,button=form.querySelector('button')
    button.disabled=true
    try{
     const r=await post('claim',{key:form.elements.key.value})
     if(!r.ok)throw Error()
     if(rev!==generation)return
     form.reset()
     window.dispatchEvent(new Event('rm:refreshAccount'))
     location.hash='orders'
    }catch{if(rev===generation)status.textContent=t('Не удалось привязать заявку. Проверьте ключ и убедитесь, что заявка ещё не привязана.','Check the key and make sure the request has not already been linked.')}
    finally{button.disabled=false}
   }
   for(const btn of list.querySelectorAll('[data-index]'))btn.onclick=async()=>{
    btn.disabled=true
    try{
     const r=await post('download',{license:data.purchases[btn.dataset.index].license,version:data.current})
     if(!r.ok)throw Error()
     const blob=await r.blob()
     if(rev!==generation)return
     const a=document.createElement('a')
     a.download='MintSupply-Pro-'+data.current+'.zip'
     a.href=URL.createObjectURL(blob)
     document.body.append(a);a.click();a.remove()
     setTimeout(()=>URL.revokeObjectURL(a.href),30000)
     refresh()
    }catch{if(rev===generation)status.textContent=t('Обновите страницу и проверьте доступ к лицензии.','Reload and check license access.')}
    finally{btn.disabled=false}
   }
  }catch{if(rev===generation)list.textContent=t('Не удалось получить покупки. Обновите страницу.','Unable to load purchases. Reload the page.')}
 }
 addEventListener('rm:account',e=>{owner=e.detail.name;refresh()})
 addEventListener('hashchange',refresh)
 addEventListener('pagehide',()=>{generation++;list.replaceChildren();status.textContent=''})
 addEventListener('pageshow',e=>{if(e.persisted)refresh()})
 refresh()
})()
