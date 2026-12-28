/* Catalog project planner. Only public service IDs go to shoreProject.
   Contacts stay in memory and go straight to the final, separate consent form. */
(()=>{
 'use strict'
 const ru=document.documentElement.lang==='ru'
 const t=(a,b)=>ru?a:b
 const esc=value=>String(value??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';')
 const modal=document.createElement('dialog')
 modal.id='rm-wizard'
 modal.setAttribute('aria-labelledby','wiz-title')
 document.body.append(modal)
 const $=s=>modal.querySelector(s)
 let project
 const fields={description:'',notes:'',budget:'',currency:t('rub','eur'),deadline:'',references:'',contact:''}
 const titles=[
  t('Выберите направление','Choose a direction'),
  t('Что будем делать?','What should we build?'),
  t('Что ещё понадобится?','Anything else?'),
  t('Расскажите о задаче','Describe your project'),
  t('На какой бюджет ориентироваться?','What is your budget?'),
  t('Когда нужен результат?','When do you need it?'),
  t('Примеры и материалы','References and files'),
  t('Как с вами связаться?','How can we reach you?'),
  t('Проверьте проект','Review your project')
 ]
 const optional=t('Согласуем','To be agreed')
 let index=0,category='',priorityId,opener,pending=false,openSession=0,importedMemo
 const catalog=()=>window.RMCatalog
 const orderable=x=>x?.publicationStatus==='published'&&x.orderable!==false&&['available','on_request'].includes(x.availability)
 const entries=()=>window.offerings.filter(orderable)
 const chosen=()=>entries().filter(x=>project.selected.has(x.id))
 const categoryName=id=>catalog().categories.find(a=>a.id===id)?.title||id
 const inArea=(x,id)=>!id||x.category===id||x.facets?.some(f=>f.category===id)
 const areas=()=>catalog().categories.filter(c=>entries().some(x=>inArea(x,c.id)))
 const rate=x=>catalog().price(x)+(['hourly','monthly','unit'].includes(x.priceType)?' / '+x.billingUnit:'')
 const getRates=rows=>rows.filter(x=>['fixed','from'].includes(x.priceType))
 const sum=(rows,k)=>rows.length?rows.reduce((a,x)=>a+x[k],0):null
 const money=(n,k)=>new Intl.NumberFormat(t('ru-RU','en-IE'),{style:'currency',currency:k.toUpperCase(),maximumFractionDigits:0}).format(n)
 const today=()=>{
  const now=new Date()
  return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
 }
 const refs=()=>fields.references.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
 function validUrl(value){
  if(value.length>1024||!/^https?:\/\/\S+$/i.test(value))return false
  try{
   const url=new URL(value)
   return !!url.hostname&&!url.username&&!url.password
  }catch{return false}
 }
 function totals(){
  const rows=chosen(),fixed=getRates(rows)
  if(!rows.length)return t('Выбрано · 0','Selected · 0')
  const min=fixed.some(x=>x.priceType==='from')?t('от ','from '):''
  const main= fixed.length?min+['rub','eur'].map(k=>money(sum(fixed,k),k)).join(' / '):optional
  return `<span>${t('Выбрано','Selected')} · ${rows.length}</span><b>${esc(main)}</b>${fixed.length<rows.length?`<small>${t('Отдельный расчёт','Quoted separately')} · ${rows.length-fixed.length}</small>`:''}`
 }
 function snapshot(estimateOnly=false){
  const rows=chosen(),fixed=getRates(rows)
  const items=rows.map(x=>({sourceId:x.id,qty:1,name:x.name,direction:categoryName(x.category),
   term:x.estimatedDuration||optional,priceType:x.priceType,rub:x.rub,eur:x.eur}))
  return {kind:'catalog-v2',lang:t('ru','en'),items,rub:sum(fixed,'rub'),eur:sum(fixed,'eur'),
   project:estimateOnly?{budget:null,currency:t('rub','eur'),deadline:'',references:[]}:
    {budget:fields.budget?Number(fields.budget):null,currency:fields.currency,deadline:fields.deadline,references:refs()}}
 }
 function brief(){
  return [fields.description.trim(),fields.notes.trim()?t('Дополнительные пожелания — ','Additional notes — ')+fields.notes.trim():''].filter(Boolean).join('\n\n')
 }
 function textarea(name,label,hint,rows=3,max=2000){
  return `<label class="w-field">${label}<textarea name="${name}" placeholder="${esc(hint)}" rows="${rows}" maxlength="${max}">${esc(fields[name])}</textarea></label>`
 }
 function checkRow(x){
  const checked=project.selected.has(x.id),inside=!checked&&project.includes(x.id)
  return `<label class="w-row"><input type="checkbox" value="${esc(x.id)}" data-w-select ${checked||inside?'checked':''} ${inside?'disabled':''}>
   <span>${esc(x.name)}${x.pack?`<small>${t('Пакет','Package')}</small>`:''}</span>
   <small>${inside?t('В составе пакета','In a package'):esc(rate(x))}</small></label>`
 }
 function selection(){
  const selected=chosen()
  return selected.length?`<details class="w-selected"><summary>${t('В проекте','In project')} · ${selected.length}</summary>${selected.map(checkRow).join('')}</details>`:''
 }
 function detail(label,content,step){
  return `<div class="w-detail"><div><small>${label}</small><div>${content}</div></div><button type="button" data-edit="${step}" aria-label="${t('Изменить','Edit')} · ${label}">${t('Изменить','Edit')}</button></div>`
 }
 function review(){
  const groups=[['fixed','from'],['hourly','monthly','unit','individual']].map((kinds,i)=>{
   const rows=chosen().filter(x=>kinds.includes(x.priceType))
   if(!rows.length)return ''
   return detail(i?t('Считаем отдельно','Quoted separately'):t('Состав и стоимость','Scope and estimate'),
    rows.map(x=>`<p>${esc(x.name)} · ${esc(rate(x))}</p>`).join(''),1)
  })
  return `<p>${t('В новой вкладке подтвердите согласие и отправьте заявку. Пока её видите только вы.','Confirm consent and submit in the new tab. Your enquiry has not been sent.')}</p>`+
   groups.join('')+
   detail(t('Дополнительно','Notes'),esc(fields.notes.trim()||'—'),2)+
   detail(t('Задача','Project'),esc(fields.description.trim()),3)+
   detail(t('Бюджет','Budget'),fields.budget?esc(money(Number(fields.budget),fields.currency)):optional,4)+
   detail(t('Желаемая дата','Preferred date'),esc(fields.deadline||optional),5)+
   detail(t('Материалы','References'),esc(refs().join('\n')||'—'),6)+
   detail(t('Контакт','Contact'),esc(fields.contact.trim()),7)
 }
 function content(){
  switch(index){
   case 0:{
    const groups=areas()
    return `<p>${t('Начните с одного направления. На следующем шаге можно объединить услуги из разных разделов.','Start with one area. On the next step you can combine services across the catalog.')}</p>
     <div class="w-cats">${[{id:'',title:t('Все направления','All areas')},...groups].map(c=>
      `<label><input type="radio" name="w-group" value="${esc(c.id)}" ${category===c.id?'checked':''}>${esc(c.title)}</label>`).join('')}</div>${selection()}`
   }
   case 1:return `<label class="w-field">${t('Направление','Area')}<select name="w-group">
     <option value="">${t('Все направления','All areas')}</option>
     ${areas().map(c=>`<option value="${esc(c.id)}" ${category===c.id?'selected':''}>${esc(c.title)}</option>`).join('')}
     </select></label>
     <label class="w-field">${t('Поиск услуг','Find services')}<input type="search" name="w-query" placeholder="${t('Название или технология','Name or technology')}"></label>
     <div id="w-current">${selection()}</div><div id="w-list"></div>`
   case 2:{
    const selected=chosen(),related=new Set(selected.flatMap(x=>x.relatedServices||[]))
    const extras=entries().filter(x=>!x.pack&&!project.includes(x.id)).sort((a,b)=>Number(related.has(b.id))-Number(related.has(a.id)))
    const options=extras.filter(x=>related.has(x.id)||selected.some(s=>s.category===x.category)).slice(0,5)
    return `<p>${t('Дополнительные услуги попадут в общую смету. Пропустите этот шаг, если всё нужное уже выбрано.','Extras are included in the estimate. Skip this step if your selection is complete.')}</p>
     ${options.map(checkRow).join('')}
     <div id="w-current">${selection()}</div>
     ${textarea('notes',t('Пожелания для отдельной оценки','Requests to quote separately'),t('Например, поддержка после запуска','For example, post-launch support'))}`
   }
   case 3:return `<p>${t('Что уже есть и какой результат вы хотите получить? Укажите платформу и важные ограничения.','What do you have already? Include the desired outcome, platform and constraints.')}</p>${textarea('description',t('Задача','Project brief'),t('Опишите идею своими словами','Describe your idea'),6,16000)}`
   case 4:return `<p>${t('Укажите верхнюю границу, если она известна. Это ориентир для команды и не меняет цены услуг.','Enter your spending limit if known. This helps the team plan without changing service prices.')}</p>
    <div class="w-budget"><label class="w-field">${t('Бюджет до','Maximum spend')}<input name="budget" inputmode="numeric" maxlength="10" value="${esc(fields.budget)}" placeholder="${optional}"></label>
    <label class="w-field">${t('Валюта','Currency')}<select name="currency"><option value="rub" ${fields.currency==='rub'?'selected':''}>₽ RUB</option><option value="eur" ${fields.currency==='eur'?'selected':''}>€ EUR</option></select></label></div>`
   case 5:return `<p>${t('Дата нужна для планирования. Уточним реальный срок после обсуждения задачи. Поле можно пропустить.','The date helps us plan. We confirm delivery after reviewing the brief. Leave it blank if flexible.')}</p>
    <label class="w-field">${t('Желаемая дата','Preferred date')}<input type="date" name="deadline" min="${today()}" value="${esc(fields.deadline)}"></label>`
   case 6:return `<p>${t('До шести ссылок на макеты, примеры или папки с материалами. По одной на строку. Не передавайте пароли и ключи. Файлы можно прикрепить в переписке после отправки заявки.','Add up to six links to designs, examples or folders, one per line. Keep passwords and keys private. You can attach files in the conversation after submitting.')}</p>
    ${textarea('references',t('Ссылки, если есть','Links, if any'),'https://…',5,6150)}`
   case 7:return `<p>${t('Оставьте один способ связи. До проверки локализации в РФ не вводите персональные данные в онлайн-формы.','Choose one contact method. Until Russian data localization is verified, keep personal information out of online forms.')}</p>
    <label class="w-field">${t('Контакт для ответа','Reply address')}<input name="contact" maxlength="160" placeholder="Email / Telegram / Discord" value="${esc(fields.contact)}" autocomplete="off"></label>
    <p><a href="${t('data.html','data-en.html')}" target="_blank" rel="noopener">${t('Политика обработки данных','Privacy policy')} ↗</a></p>`
   case 8:return review()
  }
 }
 function filterList(){
  const query=$('[name=w-query]').value.trim().toLowerCase()
  const rows=entries().filter(x=>inArea(x,category)&&[x.name,...x.tags,...x.technologies].join(' ').toLowerCase().includes(query))
  // An inbound service link suggests one option. Only the checkbox changes the project.
  const first=rows.find(x=>x.id===priorityId)
  let html=''
  if(first){
   const hint=project.includes(priorityId)?t('Уже в проекте','Already in your project'):
    t('Отметьте, чтобы добавить в проект','Select to add to your project')
   html=`<div class="w-priority"><small>${hint}</small>${checkRow(first)}</div>`
  }
  $('#w-list').innerHTML=html+rows.filter(x=>x!==first).map(checkRow).join('')||`<p>${t('Нет совпадений. Попробуйте другое название или направление.','No matches. Try another name or area.')}</p>`
 }
 function report(text,field){
  const node=$('#w-status')
  node.textContent=text
  if(field){
   const el=$('[name='+field+']')
   el?.setAttribute('aria-invalid','true')
   el?.focus()
  }
 }
 function valid(){
  if(index>0&&!chosen().length){
   if(index!==1)render(1)
   report(t('Выберите хотя бы одну услугу.','Select at least one service.'))
   return false
  }
  if(chosen().length>160){report(t('До 160 позиций в одной заявке.','Limit of 160 items per enquiry.'));return false}
  if(index===3&&!fields.description.trim())return report(t('Добавьте описание задачи.','Add your project brief.'),'description')
  if(index===4&&fields.budget&&(!/^\d+$/.test(fields.budget)||Number(fields.budget)<1||Number(fields.budget)>1e9))
   return report(t('Введите целое число от 1 до 1 000 000 000 или оставьте поле пустым.','Enter a whole number between 1 and 1,000,000,000 or leave blank.'),'budget')
  if(index===5&&($('[name=deadline]').validity.badInput||fields.deadline&&(fields.deadline<today()||fields.deadline.length!==10)))return report(t('Укажите сегодняшнюю или более позднюю дату.','Choose today or a later date.'),'deadline')
  if(index===6&&(refs().length>6||!refs().every(validUrl)))return report(t('Добавьте до шести ссылок http или https без данных входа, до 1 024 символов каждая.','Use up to six http or https links without credentials, up to 1,024 characters each.'),'references')
  if(index===7&&fields.contact.trim().length<2)return report(t('Укажите контакт для ответа.','Add a reply address.'),'contact')
  return true
 }
 function render(step){
  index=step
  modal.innerHTML=`<form autocomplete="off" novalidate>
   <div class="w-top"><div><span>RivetMint</span> · ${t('Проект','Project')} ${String(index+1).padStart(2,'0')} / 10</div>
    <button class="w-close" type="button" aria-label="${t('Закрыть','Close')}" data-w-close>×</button></div>
   <progress value="${index+1}" max="10" aria-label="${t('Прогресс заявки','Project progress')}"></progress>
   <div class="w-main">
    <h2 tabindex="-1" id="wiz-title">${titles[index]}</h2>${content()}
   </div>
   <div class="w-base">
    <div id="w-status" role="status"></div>
    <div aria-live="polite" id="w-totals">${totals()}</div>
    <div class="w-actions">
     <button type="button" data-w-back>${index?t('Назад','Back'):t('Закрыть','Close')}</button>
     <button type="submit">${index===8?t('К отправке ↗','Continue ↗'):t('Далее →','Next →')}</button>
    </div>
   </div></form>`
  if(index===1)filterList()
  $('#wiz-title').focus({preventScroll:true})
 }
 // A popup can be blocked or the API can be offline. Keep the form and let
 // the customer save a local brief without a contact address in its contents.
 function download(){
  const rows=chosen().map(x=>x.name+' · '+rate(x))
  const data=[brief(),...rows,
   t('Бюджет','Budget')+' · '+(fields.budget?money(Number(fields.budget),fields.currency):optional),
   t('Дата','Date')+' · '+(fields.deadline||optional),...refs()]
  const a=document.createElement('a')
  const url=URL.createObjectURL(new Blob([data.join('\n\n')],{type:'text/plain;charset=utf-8'}))
  a.href=url
  a.download='RivetMint.txt'
  modal.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
 }
 function transfer(){
  const session=openSession
  const reportPhase=(message,phase)=>{
   if(!modal.open||session!==openSession)return
   $('#w-save')?.remove()
   if(phase!=='opening'){
    pending=false
    $('[type=submit]').disabled=false
    $('[data-w-back]').disabled=false
   }
   if(phase==='error'){
    const save=document.createElement('button')
    save.type='button'
    save.id='w-save'
    save.textContent=t('Скачать бриф · TXT','Save brief · TXT')
    save.onclick=download
    $('#w-status').after(save)
   }
   report(message)
  }
  pending=true
  $('[type=submit]').disabled=true
  $('[data-w-back]').disabled=true
  try{window.rmReview(brief(),reportPhase,snapshot(),fields.contact.trim())}
  catch{reportPhase(t('Не удалось открыть кабинет. Проверьте подключение и повторите.','Could not open the workspace. Check your connection and retry.'),'error')}
 }
 modal.addEventListener('submit',e=>{
  e.preventDefault()
  if(pending||!valid())return
  if(index===8)transfer()
  else render(index+1)
 })
 modal.addEventListener('input',e=>{
  const el=e.target
  if(Object.hasOwn(fields,el.name))fields[el.name]=el.value
  if(el.name==='w-query')filterList()
  el.removeAttribute('aria-invalid')
  report('')
 })
 modal.addEventListener('change',e=>{
  const el=e.target
  if(el.name==='w-group'){
   category=el.value
   if(index===1)filterList()
  }
  if(!el.hasAttribute('data-w-select'))return
  const id=el.value
  if(!entries().some(x=>x.id===id))return
  const current=el.closest('.w-selected')
  const oldScroll=$('.w-main').scrollTop
  project.toggle(id)
  const group=$('#w-current')
  if(group){
   const expanded=$('.w-selected')?.open
   group.innerHTML=selection()
   if($('.w-selected'))$('.w-selected').open=expanded
  }else if(current)current.outerHTML=selection()
  if(index===1)filterList()
  for(const input of modal.querySelectorAll('[data-w-select]'))input.checked=project.includes(input.value)
  $('#w-totals').innerHTML=totals()
  $('.w-main').scrollTop=oldScroll
  const focus=[...modal.querySelectorAll('[data-w-select]:not(:disabled)')].find(input=>input.value===id&&input.getClientRects().length)
  if(focus)focus.focus({preventScroll:true})
  else ($('.w-selected summary')||$('#wiz-title')).focus({preventScroll:true})
 })
 modal.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.hasAttribute('data-w-close'))modal.close()
  else if(!pending){
   if(b.hasAttribute('data-w-back'))index?render(index-1):modal.close()
   else if(b.hasAttribute('data-edit'))render(Number(b.dataset.edit))
  }
 })
 modal.addEventListener('keydown',e=>{
  e.stopPropagation()
  if(e.target.name==='w-query'&&e.key==='Enter'&&!e.isComposing){
   e.preventDefault()
   $('#w-list input:enabled')?.focus()
  }
 })
 modal.addEventListener('close',()=>{
  if(modal.open)return
  document.body.classList.remove('wiz-open')
  pending=false
  fields.contact=''
  modal.replaceChildren()
  const draft=opener?.closest('dialog.draft[open]')
  if(draft)window.dispatchEvent(new Event('rm:wizardclose'))
  const back=opener?.isConnected?opener:(draft||document).querySelector('[data-wizard]')
  back?.focus({preventScroll:true})
 })
 // Keep an open estimate in sync with edits in other tabs.
 window.addEventListener('storage',e=>{
  if(modal.open&&!pending&&(!e.key||['rm.services.v1','rm.catalog.v21'].includes(e.key)))render(index)
 })
 function open(trigger=document.activeElement,id){
  if(modal.open)return
  project=window.shoreProject
  opener=trigger
  const memo=trigger?.closest('dialog.draft')?.querySelector('#notes')?.value
  if(memo!==undefined&&memo!==importedMemo){
   if(memo||importedMemo)fields.description=memo
   importedMemo=memo
  }
  openSession++
  document.body.classList.add('wiz-open')
  modal.showModal()
  if(!project||!catalog()?.categories||!Array.isArray(window.offerings)||!entries().length){
   modal.innerHTML=`<section class="w-main"><h2 id="wiz-title">${t('Каталог недоступен','Catalog unavailable')}</h2><p>${t('Обновите страницу и повторите.','Reload and try again.')}</p><button type="button" data-w-close>${t('Закрыть','Close')}</button></section>`
   return
  }
  const suggested=id&&entries().find(x=>x.id===id)
  priorityId=suggested?.id
  category=suggested?.category||areas().find(c=>c.id===trigger?.dataset?.area)?.id||chosen()[0]?.category||''
  render(suggested?1:0)
 }
 document.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-wizard]')
  if(trigger){e.preventDefault();open(trigger)}
 })
 window.rmWizard={open,estimate(){ project=window.shoreProject; return snapshot(true) }}
})()
