(()=>{
'use strict'
const root=document.querySelector('#orders')
if(!root)return
const ru=document.documentElement.lang==='ru'
const t=(ruText,enText)=>ru?ruText:enText
const $=q=>root.querySelector(q)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const date=n=>new Date(n).toLocaleString(ru?'ru-RU':'en-GB',{dateStyle:'medium',timeStyle:'short'})
const op=new URL(location.href).searchParams.get('operator')==='1'
const statuses={new:t('Заявка получена','Received'),discuss:t('Обсуждение','In discussion'),work:t('В работе','In progress'),review:t('На проверке','Review'),done:t('Готово','Completed'),cancelled:t('Отменено','Cancelled')}
const discord='<a class="o-cta" target="_blank" rel="noopener noreferrer" href="https://discord.gg/U5yGSvmCv">Discord <svg width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M5 19 19 5M5 5h14v14"/></svg></a>'
const text=()=>window.rmStore?.all().length?String(window.RM8?.text?.()||'').replace(/\n+https:\/\/discord\.gg\/\w+$/,''):''
const btn=(action,title,cls='')=>`<button type="button" class="${cls}" data-order="${action}">${title}</button>`
const actions=items=>'<div class="o-buttons">'+items.join('')+'</div>'
let api='api/',portal=''
function accountLink(){
 if(op||(!portal&&!window.rmStore?.all().length))return ''
 const local=portal&&new URL(portal).origin===location.origin
 const copy=local?t('Откройте все свои заявки и переписку в одном месте. Текущую смету можно проверить перед отправкой.','View all enquiries and conversations together. Review your current estimate before submitting.'):
 portal?t('Откройте форму заявки для переноса текста и сметы. Перед отправкой проверьте сумму.','Open the enquiry form to transfer your brief and estimate. Verify the total before submitting.'):
 t('Скачайте файл с выбранными услугами и ценами. Его можно прикрепить к сообщению в Discord.','Save your selected services and prices as a file to attach on Discord.')
 return '<div class="o-account"><div><h3>'+ (portal?t('Кабинет клиента','Client portal'):t('Смета проекта','Project estimate')) +'</h3><p>'+copy+'</p></div><div class="o-buttons">'+
  (portal?'<a id="o-account" class="o-cta o-solid" referrerpolicy="no-referrer" href="'+esc(portal)+'">'+t('Войти или зарегистрироваться','Sign in or register')+' →</a>':'')+
  btn('exportEstimate',t('Скачать смету · JSON','Download estimate · JSON'),'o-cta')+'</div></div>'
}
function exportEstimate(){
 const data=window.RM8.orderSnapshot()
 if(!data.items.length)return show(t('Сначала добавьте услуги в смету.','Add services to your estimate first.'))
 const a=document.createElement('a')
 a.download='RivetMint-estimate.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
root.addEventListener('click',e=>{
 const a=e.target.closest('#o-account')
 if(!a||a.origin!==location.origin)return
 try{
  const snapshot=window.RM8.orderSnapshot()
  sessionStorage.removeItem('rm9.estimate')
  if(snapshot.items.length)sessionStorage.setItem('rm9.estimate',JSON.stringify(snapshot))
 }catch{}
})
let channels=[],key='',id='',offset=0,pending='',locked=false
let searchText='',saleOffset=0
let account=null, generation=0
window.addEventListener('rm:account',({detail})=>{
  if(op)return
  const previous=account
  account=detail?.name||null
  if(previous&&previous!==account){
    // A reply in flight for the previous account must not repaint private content.
    generation++
    manual=null
    if(id||key||pending||$('#o-create'))home()
  }
})
const createKey=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+','-').replaceAll('/','_').slice(0,43)
root.innerHTML=`<h2 tabindex="-1">${op?t('Заявки студии','Studio inbox'):t('Связь со студией','Contact the studio')}</h2>
  <div class="o-stage" aria-busy="true"></div><p role="status" class="o-notice"></p>`
const stage=$('.o-stage')
function show(message=''){ $('.o-notice').textContent=message }
function paint(html){
  stage.innerHTML=html
  show()
}
const problem={
  400:t('Проверьте поля и название файла.','Check the fields and filename.'),
  401:t('Проверьте ключ доступа.','Check the access key.'),
  403:t('Доступ запрещён.','Access denied.'),
  404:t('Проверьте ключ доступа или срок хранения заявки.','Check the access key and order retention period.'),
  409:t('Условия отправки изменились. Скопируйте текст и обновите страницу.','Submission details changed. Copy your text, then reload.'),
  413:t('Превышен лимит данных заявки или файла.','File or order limit exceeded.'),
  415:t('Проверьте формат и содержимое файла.','Check the file type and contents.'),
  422:t('Состав или цены каталога изменились. Сохраните текст и заново откройте конфигуратор.','Catalog options or prices changed. Save your text and reopen the planner.'),
  429:t('Слишком много запросов. Повторите позже.','Too many requests. Try again later.')
}
async function request(path,data=null,secret=key,file=false){
  const version=generation
  const headers={'Accept':file?'application/octet-stream':'application/json'}
  if(secret)headers.Authorization='Bearer '+secret
  let body
  if(data instanceof File){
    headers['Content-Type']='application/octet-stream'
    headers['X-RM-File']=encodeURIComponent(data.name)
    body=data
  }else if(data){
    headers['Content-Type']='application/json'
    body=JSON.stringify(data)
  }
  const response=await fetch(api+path,{method:data?'POST':'GET',headers,body,redirect:'error',
    cache:'no-store',credentials:path==='orders'||(!secret&&!op)?'same-origin':'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(path==='status.json'?4500:data instanceof File?40000:15000)})
  if(version!==generation)throw {obsolete:true}
  if(!response.ok)throw Object.assign(new Error('API'),{status:response.status})
  if(response.status===204)return null
  const result=await (file?response.blob():response.json())
  if(version!==generation)throw {obsolete:true}
  return result
}
async function run(fn){
  if(locked)return
  locked=true
  show()
  stage.setAttribute('aria-busy','true')
  const buttons=[...stage.querySelectorAll('button:not(:disabled)')]
  buttons.forEach(b=>b.disabled=true)
  try{await fn()}
  catch(error){
    if(error.obsolete)return
    show(problem[error.status]||t('Не удалось получить ответ сервера. Проверьте соединение и повторите.','The server did not respond. Check your connection and try again.'))
    $('.o-notice').scrollIntoView({block:'nearest'})
  }finally{
    buttons.forEach(b=>b.disabled=false)
    locked=false
    stage.setAttribute('aria-busy','false')
  }
}
let manual=null,estimate=null
function manualBrief(){
  const field=$('#o-manual')
  if(!field)return
  if(manual===null)field.value=text()
  const long=field.value.length>2000
  const transfer=$('[data-order=review]')
  for(const action of ['copy','download']){
   const button=stage.querySelector('[data-order="'+action+'"]')
   button.disabled=!field.value.trim()
   button.classList.toggle('o-solid',!transfer&&long===(action==='download'))
  }
  const msg=$('#o-length')
  msg.textContent=transfer?t('Откроется кабинет RivetMint в новой вкладке. Регистрация не нужна.','Opens RivetMint in a new tab. No sign-up needed.'):long?t('Текст длиннее 2 000 символов. Скачайте его и прикрепите в Discord.','Over 2,000 characters. Download the file and attach it on Discord.'):''
}
function offline(){
  api='api/';portal=''
  const pages=location.origin==='https://wwfot.github.io'&&!op
  if(pages){
   paint(`<div class="o-transfer">
    <div><h3>${t('Новая заявка','New enquiry')}</h3>
    <p>${t('Проверьте услуги и добавьте детали. На следующем шаге укажите контакт и подтвердите отправку.','Review the services and add details. Enter your contact and confirm on the next screen.')}</p>
    <label for="o-manual">${t('Описание проекта','Project brief')}</label>
    <textarea id="o-manual" maxlength="24000" rows="7"></textarea>
    <small id="o-length" role="status"></small>
    ${actions([btn('review',t('Перейти к заявке →','Review enquiry →'),'o-solid'),btn('copy',t('Копировать','Copy')),btn('download','↓ TXT')])}</div>
    <aside><h3>${t('Уже есть заявка?','Existing enquiry?')}</h3>
    <p>${t('По ключу можно проверить статус, написать команде и приложить файлы.','Use your key to check progress, message the team and attach files.')}</p>
    <a class="o-cta o-solid" href="https://rivetmint-production.up.railway.app/${ru?'desk':'desk-en'}.html#account">${t('Войти в кабинет','Sign in')} ↗</a>
    <a class="o-cta" href="https://rivetmint-production.up.railway.app/${ru?'desk':'desk-en'}.html#orders">${t('Открыть по ключу','Open with key')} ↗</a>
    <p>${t('Можно также отправить текст вручную в Discord.','You can also send the text manually on Discord.')}</p>${discord}</aside></div>`)
  }else paint(`<div class="o-invite"><div><h3>${t('Отправить через Discord','Send via Discord')}</h3>
   <p>${t('Проверьте текст, скопируйте его и отправьте команде в Discord. Автоматическая отправка сейчас недоступна.','Review the draft, copy it and send it to the team on Discord. Automatic submission is currently unavailable.')}</p>
   <label for="o-manual">${t('Текст сообщения','Your message')}</label>
   <textarea rows="6" id="o-manual" maxlength="24000" placeholder="${t('Расскажите о задаче, сроках и бюджете','Describe your project, timeline and budget')}"></textarea>
   <small id="o-length" role="status"></small>
   ${actions([btn('copy',t('Скопировать бриф','Copy brief'),'o-solid'),discord,btn('download',t('Скачать бриф · TXT','Save brief · TXT'))])}
   ${btn('probe',t('Проверить подключение','Check connection'))}</div>
   <div class="o-mark" aria-hidden="true"><img src="assets/icon.svg" width="72" height="72" alt=""></div></div>${accountLink()}`)
  if(manual!==null)$('#o-manual').value=manual
  manualBrief()
  $('#o-manual').oninput=e=>{manual=e.target.value;manualBrief()}
}
addEventListener('rmchange',()=>queueMicrotask(manualBrief))
function download(){
  const value=($('#o-manual')||$('#o-create').elements.brief).value
  if(!value.trim()){show(t('Напишите сообщение или добавьте услуги.','Write a message or add services.'));return}
  const link=document.createElement('a')
  link.download='RivetMint.txt'
  link.href=URL.createObjectURL(new Blob(['\uFEFF',value],{type:'text/plain;charset=utf-8'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}
const keyField=()=>`<form id="o-login"><label>${op?t('Ключ оператора','Operator key'):t('Ключ заявки','Order key')}<input type="password" maxlength="128" minlength="32" autocomplete="off" name="key" required></label>
  <button class="o-solid" type="submit">${t('Открыть','Open')}</button></form>`
function home(){
  if(id)manual=null
  key=id=pending=''
  estimate=null
  offset=0
  searchText=''
  saleOffset=0
  if(op){paint(keyField());return}
  paint(accountLink()+`<div class="o-home"><div><h3>${t('Новая заявка','New enquiry')}</h3>
   <p>${t('Проверьте бриф перед отправкой. Вы получите ключ для просмотра статуса, переписки и обмена файлами.','Review the brief before submitting. You’ll get a key to track progress, chat and share files.')}</p>
   ${actions([btn('new',t('Проверить бриф','Review brief'),'o-solid'),discord])}</div>
   <div><h3>${t('Уже отправили заявку?','Already submitted?')}</h3>${keyField()}</div></div>`)
}
async function probe(){
  api='api/'
  try{
    let status=await request('status.json',null,'')
    // Only the same-origin deployment file can designate a separate customer API.
    if(!op&&status.rm===1&&status.online===false&&status.customerApi){
      const target=new URL(status.customerApi)
      if(target.protocol!=='https:'||target.origin!==status.customerApi)return offline()
      api=target.origin+'/api/'
      status=await request('status.json',null,'')
      if(status.customerOnly!==true)return offline()
    }
    if(status.rm!==1||status.online!==true||!Array.isArray(status.channels))return offline()
    portal=!op&&status.accounts===true?new URL('account.html?lang='+t('ru','en'),new URL(api,location.href).origin).href:''
    channels=status.channels
    home()
    if(!op)rmReceive((value,snapshot,contact)=>{
      manual=value
      create(true,snapshot,!!contact)
      if(snapshot?.kind==='catalog-v2'&&$('#o-create')){
        $('#o-create').elements.contact.value=contact||''
        const heading=$('h2')
        heading.focus({preventScroll:true})
        const header=document.querySelector('header')
        heading.style.scrollMarginTop=((header?.offsetHeight||74)+14)+'px'
        heading.scrollIntoView({block:'start',behavior:'instant'})
      }else window.scrollTo({top:0,behavior:'instant'})
    })
  }catch{offline()}
}
function create(imported=false,snapshot=null,fromPlanner=false){
  try{estimate=imported?(snapshot||{items:[]}):window.RM8.orderSnapshot()}
  catch{show(t('Проверьте состав и цены сметы.','Check the estimate items and prices.'));return}
  pending=createKey()
  const privacy=channels.length?t('В уведомлениях команда получит только номер заявки через ','The team will receive only your enquiry number via ')+esc(channels.join(', '))+'.':
    t('Команда увидит заявку в кабинете. Уведомления в мессенджеры отключены.','The team can access this in the studio inbox. Messenger notifications are off.')
  const wizard=estimate.kind==='catalog-v2'
  paint(`<form id="o-create">
    ${wizard&&fromPlanner?`<h3>10 / 10 · ${t('Подтверждение заявки','Confirm enquiry')}</h3>`:''}
    <p>${t('До проверки локализации данных для РФ не вводите персональные данные в онлайн-формы.','Until Russian data localization is verified, keep personal information out of online forms.')}</p>
    <label>${t('Как с вами связаться?','How can we reach you?')}<input name="contact" ${wizard?'autocomplete="off" minlength="2"':''} maxlength="160" placeholder="Email / Discord / Telegram" required></label>
    <label>${t('Бриф','Brief')}<textarea name="brief" rows="9" maxlength="24000" required></textarea></label>
    ${estimate.items.length?estimateView(estimate,true):''}
    <p>${privacy} ${t('Заявка, сообщения и файлы хранятся на сервере студии 180 дней после последнего изменения. Не указывайте пароли.','The studio stores your enquiry, messages and files for 180 days after the last update. Never include passwords.')}</p>
    <p class="o-legal">${[['legal','Реквизиты','Business details'],['offer','Оферта','Public offer'],['data','Политика обработки данных','Privacy policy']].map(([key,a,b])=>`<a href="${key}${t('.html','-en.html')}" target="_blank" rel="noopener">${t(a,b)} ↗</a>`).join(' · ')}</p>
    <p>${t('Отправка заявки не обязывает вас платить.','An enquiry does not commit you to payment.')}</p>
    <label class="o-check"><input name="consent" type="checkbox" required><span>${t('Даю','I give')} <a href="${t('consent-rm24.html','consent-rm24-en.html')}" target="_blank" rel="noopener">${t('согласие на обработку данных заявки','consent to process my enquiry data')} ↗</a></span></label>
    <div class="o-buttons"><button class="o-solid" type="submit">${t('Отправить заявку','Submit enquiry')}</button>${btn('home',t('Назад','Back'))}</div>
  </form>`)
  const brief=$('#o-create').elements.brief
  brief.value=manual??text()
  brief.oninput=()=>{manual=brief.value}
}
const logout=()=>btn('home',op?t('Выйти','Sign out'):t('К заявкам','All enquiries'))
const refresh=()=>btn('refresh',t('Обновить','Refresh'))
const stamp=o=>`<span class="o-flag">${statuses[o.status]}</span><b>#${esc(o.id)}</b> <time>${date(o.updated)}</time>`
async function inbox(){
  const [orders,summary]=await Promise.all([
    request('list?offset='+offset),request('admin/summary').catch(()=>null)
  ])
  const totals=summary?[t('Аккаунты','Accounts')+' · '+summary.accounts,
    ...summary.statuses.map(item=>(statuses[item.status]||item.status)+' · '+item.total)] : []
  id=''
  paint(`<div class="o-head"><h3>${t('Заявки','Enquiries')}</h3>${actions([btn('ledger',t('Покупки Pro','Pro sales')),refresh(),logout()])}</div>
   <div class="o-totals">${totals.map(label=>'<span>'+esc(label)+'</span>').join('')}</div>
   <div class="o-list">${orders.map(o=>`<button type="button" data-ticket="${esc(o.id)}">${stamp(o)}</button>`).join('')||t('Список пуст','No orders')}</div>
   ${actions([offset?btn('prev','← '+t('Назад','Back')):'',orders.length===30?btn('next',t('Далее','Next')+' →'):''])}`)
}
const event=e=>`<div class="o-event"><time>${date(e.created)}</time><strong>${e.role==='studio'?'RivetMint':t('Заказчик','Client')}</strong>
  ${e.kind==='file'?`<button type="button" data-file="${esc(e.id)}" data-name="${esc(e.value)}">↓ ${esc(e.value)} · ${Math.ceil(e.filesize/1024)} KB</button>`:
     e.kind==='status'?`<span class="o-flag">${statuses[e.value]}</span>`:`<p>${esc(e.value)}</p>`}</div>`
const query=()=>id?'?id='+encodeURIComponent(id):''
const codePanel=()=>`<div class="o-secret">
 <b>${t('Сохраните ключ до закрытия страницы','Save your key before leaving')}</b>
 <p>${t('Любой, у кого есть этот ключ, может открыть переписку и файлы. Ключ не сохраняется в браузере.','Anyone with this key can access your messages and files. The browser does not save it.')}</p>
 <code>${esc(key)}</code> ${btn('secret',t('Копировать ключ','Copy key'))}</div>`
function estimateView(snapshot,review=false){
  if(snapshot.kind==='catalog-v2'){
    const {budget,currency,deadline,references}=snapshot.project
    const unknown=t('Согласуем','To be agreed')
    const rate=row=>{
      if(row.rub==null)return t('Индивидуальный расчёт','Custom quote')
      const suffix=({unit:t(' за единицу',' per unit'),hourly:t(' в час',' per hour'),monthly:t(' в месяц',' per month')})[row.priceType]||''
      const prefix=(row.priceType==='from'||(!row.priceType&&snapshot.items.some(i=>i.priceType==='from')))?t('от ','from '):''
      return prefix+esc(row.rub)+' ₽ / '+esc(row.eur)+' €'+suffix
    }
    const separate=snapshot.items.some(i=>!['from','fixed'].includes(i.priceType))
    return `<details ${review?'open':''}><summary>${t('Предварительная смета','Preliminary estimate')} · ${snapshot.rub==null?unknown:rate(snapshot)}</summary>
      ${snapshot.items.map(i=>`<p>${esc(i.direction)} · ${esc(i.name)} · ${rate(i)}</p>`).join('')}
      ${separate?`<p>${t('Тарифы и индивидуальный расчёт в сумму не входят.','Rates and custom quotes are excluded from this total.')}</p>`:''}
      <p>${t('Бюджет','Budget')} · ${budget==null?unknown:esc(budget)+' '+(currency==='eur'?'€':'₽')}<br>
      ${t('Желаемый срок','Target date')} · ${deadline?esc(deadline):unknown}</p>
      ${references.length?`<p style="overflow-wrap:anywhere">${t('Материалы','References')}<br>${references.map(esc).join('<br>')}</p>`:''}
      ${review?`<p>${t('Смета и параметры приложены отдельно. Чтобы изменить их, вернитесь к проекту в исходной вкладке.','Estimate and options are attached separately. To revise them, return to your project in the original tab.')}</p>`:''}
    </details>`
  }
  return `<details><summary>${t('Предварительная смета','Preliminary estimate')} · ${esc(snapshot.rub)} ₽ / ${esc(snapshot.eur)} €</summary>
    ${op?`<p><strong>${t('Старая форма · требуется проверка','Legacy form · review required')}</strong><br>${t('Сверьте состав и суммы вручную. Смета не подтверждает оплату.','Verify the scope and amounts manually. The estimate does not confirm payment.')}</p>`:''}
    ${review?`<p>${t('Смета отправляется вместе с брифом. Правки брифа её не меняют.','The estimate is attached separately. Editing the brief leaves it unchanged.')}</p>`:''}
    ${snapshot.items.map(i=>`<p>${esc(i.direction)} · ${esc(i.name)} × ${esc(i.qty)} · ${esc(i.rub)} ₽ / ${esc(i.eur)} € · ${esc(i.term)}</p>`).join('')}</details>`
}
function deliveryPanel(delivery){
  if(!op||!delivery)return ''
  const {state,error}=delivery
  const failed=['failed','error','dead'].includes(state)
  const label=failed?t('Ошибка доставки','Delivery failed'):
    ['pending','queued'].includes(state)?t('В очереди','Queued'):
    ['sent','delivered'].includes(state)?t('Доставлено','Delivered'):state
  return `<div class="o-buttons" tabindex="-1" id="o-delivery"><strong>Discord · ${esc(label)}</strong>
    ${error?`<p>${esc(error)}</p>`:''}
    ${failed?btn('retry',t('Повторить доставку','Retry delivery'),'o-solid'):''}</div>`
}
async function ledger(q=searchText,start=saleOffset){
 const {purchases,more}=await request('admin/sales',{query:q,offset:start})
 searchText=q
 saleOffset=start
 id=''
 paint(`<div class="o-head"><h3>${t('Покупки Pro','Pro sales')}</h3>${actions([btn('inbox',t('К заявкам','All enquiries')),logout()])}</div>
 <form id="o-search-sales">
 <label>${t('Логин, номер заявки или лицензия целиком','Exact username, enquiry number or license ID')}
 <input type="search" name="query" maxlength="96" value="${esc(q)}"></label>
 ${actions(['<button type="submit" class="o-solid">'+t('Найти','Search')+'</button>',q?btn('ledger',t('Сбросить','Reset')):''])}
 </form>
 ${purchases.map(p=>salePanel({owner:p.owner,purchase:p},true)).join('')||t('Покупок не найдено','No purchases found')}
 ${actions([start?btn('prevSales','← '+t('Назад','Back')):'',more?btn('nextSales',t('Далее','Next')+' →'):''])}`)
 $('h2').focus()
}
function salePanel(sale,inLedger=false){
 if(!sale)return ''
 if(!op){
  if(sale.issued)return '<div class="sale19"><a href="#purchases">'+t('MintSupply Pro · Открыть покупки','MintSupply Pro · View purchases')+' →</a></div>'
  if(!sale.linked)return '<a href="#purchases">'+t('Привязать заявку к аккаунту по ключу','Link request to account with key')+' →</a>'
  return ''
 }
 if(!sale.owner)return '<p>'+t('Для выдачи Pro попросите клиента привязать ключ заявки в разделе «Покупки».','For Pro delivery, ask the client to link their request key in Purchases.')+'</p>'
 const p=sale.purchase
 return `<details class="sale19"><summary>${inLedger?'#'+esc(p.ref):'MintSupply Pro'} · ${esc(sale.owner)} · ${p?p.revoked?t('Отозвана','Revoked'):t('Выдана','Issued'):t('Выдать лицензию','Issue license')}</summary>
 ${inLedger?p.activeOrder?`<button type="button" data-ticket="${esc(p.ref)}">${t('Открыть заявку','View enquiry')} →</button>`:`<p>${t('Срок хранения заявки истёк','The enquiry has expired')}</p>`:''}
 <form ${inLedger?`data-sale-ref="${esc(p.ref)}"`:'id="o-sale"'}>
 <input type="hidden" name="owner" value="${esc(sale.owner)}">
 ${p?`<code>${esc(p.license)}</code><p>${p.amount/100} ${esc(p.currency)} · ${date(p.issued)}</p><p>${esc(p.terms)}</p>
 ${p.revoked?date(p.revoked):`<input type="hidden" name="license" value="${esc(p.license)}"><button>${t('Отозвать доступ','Revoke access')}</button>`}`:
 `<label>${t('Полученная сумма','Amount received')}<input name="amount" required type="number" step="0.01" min="0.01" max="10000000"></label>
 <select name="currency" aria-label="${t('Валюта','Currency')}"><option>RUB</option><option>EUR</option></select>
 <label>${t('Согласованные условия лицензии','Agreed license terms')}<textarea required name="terms" maxlength="500"></textarea></label>
 <button>${t('Подтвердить оплату и выдать Pro','Confirm payment and issue Pro')}</button>`}
 </form></details>`
}
async function order(first=false){
  const data=await request('order'+query())
  id=data.id
  const opts=Object.entries(statuses).map(([v,n])=>`<option value="${v}" ${v===data.status?'selected':''}>${n}</option>`).join('')
  const draft=$('#o-message')?.elements.value.value
  paint(`<div class="o-head">${stamp(data)}${actions([op?btn('inbox',t('К списку','All orders')):'',refresh(),logout()])}</div>
   ${op?`<form id="o-status"><label>${t('Статус','Status')}<select name="value">${opts}</select></label><button type="submit">${t('Изменить статус','Change status')}</button></form>`:
       !key?'':first?codePanel():`<details><summary>${t('Показать ключ','Show key')}</summary>${codePanel()}</details>`}
   ${deliveryPanel(data.delivery)}
   ${salePanel(data.sale)}
   ${first&&channels.length?`<p>${t('Заявка сохранена. Доставка уведомлений при отправке','Enquiry saved. Notification delivery at submission')} — ${esc((data.sent||[]).join(', ')||t('нет подтверждения','unconfirmed'))}.</p>`:''}
   <details><summary>${t('Бриф и контакты','Brief and contact')}</summary><p>${esc(data.contact)}</p><p class="o-brief">${esc(data.brief)}</p>
    ${data.consent?`<small>${t('Согласие','Consent')} · ${esc(data.consent.version)} · ${date(data.consent.acceptedAt)}<br>
      ${t('Каналы при отправке','Channels at submission')} · ${esc(data.consent.channels.join(', ')||'—')}<br>
      ${t('Доставка подтверждена','Delivery confirmed')} · ${esc(data.sent.join(', ')||'—')}</small>`:''}</details>
   ${data.snapshot?.items?.length?estimateView(data.snapshot):''}
   <h3>${t('Переписка','Conversation')}</h3>
   <div class="o-log">${data.events.map(event).join('')||t('Здесь появятся ответы и файлы. Нажмите «Обновить», чтобы проверить сообщения.','Replies and attachments will appear here. Press Refresh to check for messages.')}</div>
   <form id="o-message"><label>${t('Сообщение','Message')}<textarea name="value" maxlength="2500" required rows="3"></textarea></label>
   <button type="submit" class="o-solid">${t('Отправить сообщение','Send message')}</button></form>
   <form id="o-upload"><label>${t('Файл до 5 МБ, всего до 20 МБ','File up to 5 MB, 20 MB total')}<small>PNG, JPG, PDF, TXT, JSON, YAML</small>
   <input type="file" name="upload" accept=".jpg,.jpeg,.png,.pdf,.txt,.json,.yml,.yaml" required></label>
   <button type="submit">${t('Загрузить файл','Upload file')}</button></form>`)
  if(draft)$('#o-message').elements.value.value=draft
  $('.o-log').scrollTop=$('.o-log').scrollHeight
}
async function copy(value){
  if(!value.trim()){show(t('Напишите сообщение или добавьте услуги.','Write a message or add services.'));return}
  try{await navigator.clipboard.writeText(value);show(t('Скопировано','Copied'))}
  catch{
    const field=$('#o-manual')||document.createElement('textarea')
    if(!field.isConnected){
      field.value=value
      field.readOnly=true
      field.setAttribute('aria-label',t('Текст для копирования','Copy this text'))
      stage.append(field)
    }
    field.select()
    show(t('Скопируйте выделенный текст вручную.','Copy the selected text manually.'))
  }
}
const handlers={
  review:()=>rmReview($('#o-manual').value,show,window.RM8.orderSnapshot()),
  exportEstimate,probe,home,new:create,inbox,download,copy:()=>copy($('#o-manual').value),secret:()=>copy(key),
  retry:async()=>{
    if(!op||!id)return
    await request('retry'+query(),{})
    await order()
    ($('#o-delivery')||$('h2')).focus()
  },
  refresh:()=>id?order():inbox(),
  ledger:()=>ledger('',0),
  prevSales:()=>ledger(searchText,Math.max(0,saleOffset-20)),
  nextSales:()=>ledger(searchText,saleOffset+20),
  prev:()=>{offset=Math.max(0,offset-30);return inbox()},
  next:()=>{offset+=30;return inbox()}
}
root.addEventListener('click',e=>{
  const button=e.target.closest('button[type="button"]')
  if(!button)return
  const data=button.dataset
  run(async()=>{
    if(data.file){
      const blob=await request('file'+query()+'&file='+encodeURIComponent(data.file),null,key,true)
      const link=document.createElement('a')
      link.href=URL.createObjectURL(blob)
      link.download=data.name
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),10000)
    }else if(data.ticket){
      if(!op)key=''
      id=data.ticket
      try{await order()}catch(e){if(!op)id='';throw e}
    }
    else if(handlers[data.order])await handlers[data.order]()
    if(['home','new','inbox'].includes(data.order)||data.ticket)$('h2').focus()
  })
})
root.addEventListener('submit',e=>{
  e.preventDefault()
  const form=e.target
  const data=Object.fromEntries(new FormData(form))
  run(async()=>{
    if(form.id==='o-search-sales')return ledger(data.query.trim(),0)
    if(form.id==='o-sale'||form.dataset.saleRef){
      const revoke=!!data.license
      if(form.dataset.saleRef&&!revoke)return
      const msg=revoke?t('Отозвать доступ к скачиванию? Уже скачанные файлы останутся у клиента.','Revoke downloads? Files already downloaded remain with the client.'):
       t('Оплата действительно получена? Выдать MintSupply Pro','Payment received? Issue MintSupply Pro')+' · '+data.amount+' '+data.currency
      if(!confirm(msg+' · '+data.owner+(revoke?' · '+data.license:'')))return
      await request('admin/sale'+(form.dataset.saleRef?'?id='+encodeURIComponent(form.dataset.saleRef):query()),revoke?{...data,action:'revoke'}:
       {...data,amount:Math.round(Number(data.amount)*100),action:'issue',paid:true})
      if(form.dataset.saleRef){
        await ledger()
        show(t('Доступ к скачиванию отозван.','Download access revoked.'))
        return
      }
      await order()
      $('.sale19').open=true
      return
    }else if(form.id==='o-login'){
      id=''
      key=data.key.trim()
      if(op)await inbox();else await order()
    }else if(form.id==='o-create'){
      if(!data.contact.trim()||!data.brief.trim())throw {status:400}
      let saved
      try{saved=await request('orders',{...data,channels,snapshot:estimate,consent:!!data.consent,consentVersion:'request-rm24'},pending)}
      catch(err){
        if(err.obsolete)throw err
        if(!err.status||err.status>=500){
          try{saved=await request('order',null,pending)}
          catch{
            if(!$('#o-uncertain')){
              const warning=document.createElement('div')
              warning.id='o-uncertain'
              warning.innerHTML='<p>'+t('Сервер мог получить заявку. Сохраните ключ и повторите отправку в этой форме без изменений. Так заявка не продублируется.','The server may have received your enquiry. Save the key and retry with the same details in this form to avoid a duplicate.')+'</p>'+
                '<details><summary>'+t('Показать ключ','Show key')+'</summary><div class="o-secret"><code>'+esc(pending)+'</code></div></details>'+
                btn('download',t('Скачать бриф · TXT','Download brief · TXT'))
              form.append(warning)
            }
            throw err
          }
        }else throw err
      }
      key=pending;id=saved.id
      paint(codePanel()+actions([refresh(),logout()]))
      await order(true)
    }else if(form.id==='o-upload'){
      if(data.upload.size>5*1024**2)throw {status:413}
      await request('file'+query(),data.upload)
      form.reset()
      await order()
    }else{
      const path=form.id==='o-message'?'message':'status'
      if(!data.value.trim())throw {status:400}
      await request(path+query(),data)
      form.reset()
      await order()
    }
    $('h2').focus()
  })
})
window.addEventListener('pagehide',()=>{
  generation++;account=null
  manual=null;key=id=pending=''
  estimate=null
  searchText=''
  saleOffset=0
  stage.replaceChildren()
  show()
})
window.addEventListener('pageshow',e=>{if(e.persisted)run(probe)})
if(location.protocol==='file:'){stage.setAttribute('aria-busy','false');offline()}
else run(probe)
})()

