(()=>{
 const root=document.getElementById('architect')
 const P=window.RMPortal
 if(!root||!P)return
 const ru=document.documentElement.lang==='ru', t=(a,b)=>ru?a:b
 const $=s=>root.querySelector(s)
 const sample=[t('Хочу сервер Minecraft 1.21.4 с выживанием, кланами, экономикой, лаунчером и сайтом.','Minecraft 1.21.4 survival server with clans, economy, launcher and website.'),t('Нужен сайт для студии йоги с онлайн-записью, логотипом и CRM.','A website for a yoga studio with booking, logo and CRM.')]
 root.innerHTML=`
 <div class="ar-start">
 <div class="pl-start"><div class="label10"><i></i>RivetMint Architect</div>
 <h2>${t('Что задумали?','What’s the idea?')}</h2>
 <p>${t('Опишите проект своими словами. Подберём услуги по ключевым словам, сравним бюджеты и подготовим черновик ТЗ.','Describe your project. We’ll match keywords to services, compare budgets and draft a specification.')}</p>
 <small>${t('Работает в браузере. Текст остаётся у вас.','Runs in your browser. Your text stays private.')}</small><a href="${rmPlans.desk}">${t('Мои черновики','My drafts')} →</a></div>
 <form><label for="ar-text">${t('Задача','Your project')}</label>
 <select aria-label="${t('Направление проекта','Project type')}"><option value="auto">${t('Автовыбор','Auto-detect')}</option><option value="mc">Minecraft</option><option value="biz">${t('Бизнес','Business')}</option></select>
 <textarea id="ar-text" maxlength="700" rows="4" placeholder="${sample[0]}"></textarea>
 <div class="ar-ex">${t('Пример','Try')} <button type="button">Minecraft</button><button type="button">${t('Бизнес','Business')}</button></div>
 <button class="rm-primary">${t('Подобрать услуги →','Build plan →')}</button>
 <output role="status"></output></form></div>
 <div class="ar-result" hidden>
 <h3 tabindex="-1">${t('Варианты запуска','Launch options')}</h3>
 <div class="ar-options"></div>
 <p class="ar-limit"></p>
 <div class="ar-split"><div><div class="ar-items"></div>
 <select class="ar-add" aria-label="${t('Добавить услугу','Add a service')}"></select></div>
 <div class="ar-total">
 <strong aria-live="polite"></strong><p class="ar-save"></p>
 <details open><summary>${t('Предварительное ТЗ','Draft specification')}</summary><div class="ar-doc"></div></details>
 <button class="rm-primary" data-apply>${t('Добавить в проект и перейти к брифу','Add to project and open brief')}</button>
 <button data-file>↓ ${t('Скачать ТЗ в TXT','Download spec as TXT')}</button>
 <small>${t('Уже выбранные услуги останутся в проекте. Сумма здесь относится только к плану.','Existing selections are kept. This estimate covers only this plan.')}</small>
 <div class="pl-save">
 <label for="pl-name">${t('Название варианта','Version name')}</label>
 <input id="pl-name" maxlength="70" placeholder="${t('Например, первый запуск','For example, first launch')}">
 <small>${t('Сохраним описание и ТЗ только в этом браузере. Не указывайте пароли и личные данные.','The description and spec stay in this browser. Omit passwords and personal data.')}</small>
 <button type="button" data-draft>${t('Сохранить вариант','Save version')}</button><a href="${rmPlans.desk}">${t('Черновики','Drafts')} →</a>
 </div>
 <output role="status"></output>
 </div></div></div>`
 const input=$('textarea'),direction=$('select'),result=$('.ar-result')
 const add=$('.ar-add'), apply=$('[data-apply]'),file=$('[data-file]')
 let plan,choices,selected,mode,doc,summary,lastNote='',before=''
 let added=new Set()
 window.addEventListener('rmchange',()=>{
  const keys=window.rmStore.all()
  for(const key of added)if(!keys.includes(key))added.delete(key)
 })
 const names=[t('Первый этап','First stage'),t('Основной','Core'),t('Расширенный','Extended')]
 const services=ids=>P.codes([...ids])
 const format=ids=>P.price(services(ids))
 const titles=ids=>services(ids).map(x=>x.title).join(', ')
 function tech(){
  const has=id=>selected.has(plan.group+':'+id)
  const lines=[]
  if(plan.group==='mc'){
   if(has('packs')||has('plugins-custom'))lines.push(t('Java Edition · Paper и собственные плагины RivetMint. Согласовать механику и проверить совместимость на тестовом сервере.','Java Edition · Paper with RivetMint plugins. Confirm gameplay rules and test compatibility on a staging server.'))
   if(has('mods'))lines.push(t('Моды · согласовать загрузчик','Mods · confirm loader')+' '+(plan.loader||'Fabric / NeoForge')+t(' и зависимости.',' and dependencies.'))
   if(has('bedrock'))lines.push(t('Bedrock · проверить пакеты поведения и ресурсов на целевых устройствах.','Bedrock · test behavior and resource packs on target devices.'))
   if(has('mods')&&(has('packs')||has('plugins-custom')))lines.push(t('Моды и плагины Paper требуют разных платформ. Согласовать архитектуру до оценки.','Mods and Paper plugins target different platforms. Confirm architecture before estimating.'))
   if(has('plugins-custom')&&/клан|экономик|clan|economy/i.test(input.value))lines.push(t('Уточнить роли в кланах, источники валюты и правила обмена. Базовая цена плагина покрывает только одну простую задачу.','Confirm clan roles, currency sources and trading rules. Plugin base pricing covers only one simple task.'))
   if(has('launchers'))lines.push(t('Лаунчер с нуля оцениваем отдельно от настройки профиля.','A custom launcher is quoted separately from profile setup.'))
   if(has('web'))lines.push(t('Сайт · адаптивная вёрстка. Уточнить связь с игровыми аккаунтами.','Responsive website. Confirm player account integration.'))
   lines.push(plan.version?t('Запрошена версия ','Requested version ')+plan.version+t('. Совместимость нужно проверить.','. Compatibility needs verification.'):t('Уточнить версию игры и платформу сервера.','Confirm the game version and server platform.'))
  }else{
   if(has('web')||has('landing'))lines.push(t('Сайт · адаптивная вёрстка, форма заявки и проверка на телефоне.','Responsive website, contact form and mobile testing.'))
   if(has('shop'))lines.push(t('Магазин · готовая платформа. Уточнить число товаров и способ оплаты.','Store · hosted commerce platform. Confirm item count and payment options.'))
   if(has('booking'))lines.push(t('Онлайн-запись · виджет бронирования. Проверить свободные слоты и уведомления.','Booking widget. Test availability and notifications.'))
   if(has('crm')||has('integrations')||has('apps'))lines.push(t('Интеграции · сверить версии API и права доступа, проверить тестовую заявку.','Integrations · confirm API versions and permissions, then test a sample request.'))
   if(!lines.length)lines.push(t('Уточнить исходные материалы, форматы и критерии приёмки.','Confirm source materials, formats and acceptance criteria.'))
  }
  if(has('qa'))lines.push(t('До запуска проверить основной сценарий и повторить его после исправлений.','Test the main user journey before launch and repeat it after fixes.'))
  return lines.join('\n')
 }
 function update(){
  const valid=selected.size>0
  $('.pl-save button').disabled=file.disabled=apply.disabled=!valid
  $('.ar-total strong').textContent=valid?P.both(services(selected)):t('Выберите услуги','Select services')
  const later=plan.ids.filter(id=>!selected.has(id))
  const extra=[...selected].filter(id=>!plan.ids.includes(id))
  const postpone=extra.length?extra:[...selected].filter(id=>!plan.plans[0].includes(id))
  const save=postpone.length?t('Можно отложить ','Consider deferring ')+titles(postpone)+t('. Разница по базовым тарифам — ','. Base price difference is ')+format(postpone)+'.':''
  $('.ar-save').textContent=save
  const lines=tech()
  const deferred=later.length?t('Вне этого этапа — ','Outside this stage — ')+titles(later):''
  $('.ar-doc').textContent=valid?[lines,deferred].filter(Boolean).join('\n\n'):''
  summary=[input.value.trim(),t('Состав работ — ','Deliverables — ')+titles(selected),lines,deferred].filter(Boolean).join('\n\n')
  doc=['RivetMint Architect',summary,...services(selected).map(s=>s.title+' · '+P.both([s])+'\n'+s.scope),P.both(services(selected)),save,$('.ar-limit').textContent].join('\n\n')
  $('.ar-total output').textContent=''
  root.querySelectorAll('.ar-options button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===mode)))
 }
 function render(){
  $('.ar-items').innerHTML=services(choices).map(s=>`<label><input type="checkbox" value="${s.key}" ${selected.has(s.key)?'checked':''}><b>${s.title}</b><span>${P.price([s])}</span><small>${s.scope}</small></label>`).join('')
  add.replaceChildren(new Option(t('+ Добавить услугу','+ Add service'),''))
  for(const s of P.items)if(s.group===plan.group&&!choices.includes(s.key))add.add(new Option(s.title+' · '+P.price([s]),s.key))
  add.hidden=add.options.length===1
  update()
 }
 function options(){
  $('.ar-options').innerHTML=plan.plans.map((ids,i)=>`<button data-plan="${i}"><b>${names[i]}</b><span>${format(ids)}</span><small>${t('Услуг','Services')} · ${ids.length}</small></button>`).join('')
 }
 function choose(i){
  mode=i;selected=new Set(plan.plans[i]);render()
 }
 $('.ar-options').onclick=e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.plan)}
 $('.ar-items').onchange=e=>{
  const id=e.target.value
  if(e.target.checked)selected.add(id);else selected.delete(id)
  mode=-1;update()
 }
 add.onchange=()=>{if(add.value){selected.add(add.value);choices.push(add.value);mode=-1;render()}}
 function invalidate(){result.hidden=true;$('form output').textContent=''}
 input.oninput=direction.onchange=invalidate
 root.querySelectorAll('.ar-ex button').forEach((b,i)=>b.onclick=()=>{input.value=sample[i];direction.value=i?'biz':'mc';invalidate();input.focus()})
 $('form').onsubmit=e=>{
  e.preventDefault();invalidate()
  plan=window.architectPlan(input.value,direction.value)
  if(!plan){$('form output').textContent=t('Укажите конкретную задачу, например «плагин» или «интернет-магазин», и проверьте направление.','Try a specific task like “plugin” or “online store” and check the project type.');input.focus();return}
  choices=[...new Set(plan.plans.flat())]
  $('.ar-limit').textContent=(plan.group==='mc'?'Minecraft':t('Бизнес','Business'))+' · '+t('В описании распознаны услуги — ','Matched services — ')+titles(plan.ids)+'. '+t('Остальные можно добавить по желанию. Цены указаны за базовый объём каждой услуги. Индивидуальные функции оцениваем отдельно.','The rest are optional. Prices cover the base scope of each service. Custom features require a separate quote.')
  options();choose(Math.min(plan.plans.length-1,plan.ids.length===1?0:1))
  result.hidden=false
  $('h3').focus({preventScroll:true});result.scrollIntoView({block:'start'})
 }
 file.onclick=()=>{
  const link=document.createElement('a')
  link.download='RivetMint-Architect.txt'
  link.href=URL.createObjectURL(new Blob(['\ufeff',doc],{type:'text/plain;charset=utf-8'}))
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000)
 }
 apply.onclick=()=>{
  const note=document.querySelector('#note10')
  if(note.value!==lastNote)before=note.value
  const next=[before,summary].filter(Boolean).join('\n\n')
  if(next.length>note.maxLength){$('.ar-total output').textContent=t('Сократите текст брифа или скачайте ТЗ отдельно.','Shorten your brief or download the specification separately.');return}
  const keep=window.rmStore.all().filter(id=>!added.has(id))
  window.rmStore.save([...keep,...selected])
  added=new Set([...selected].filter(id=>!keep.includes(id)))
  apply.textContent=t('Обновить план в проекте','Update plan in project')
  $('.ar-total small').textContent=t('При обновлении заменим только услуги этого плана. Остальные позиции проекта сохраним.','Updating replaces only services added by this plan. Other selections stay in your project.')
  document.querySelector('[data-qgroup='+plan.group+']').click()
  note.value=lastNote=next
  document.querySelector('.att10 input').checked=true
  note.dispatchEvent(new Event('input',{bubbles:true}))
  document.querySelector('#contact').scrollIntoView()
  note.focus({preventScroll:true})
 }
 document.addEventListener('click',e=>{if(!result.hidden&&e.target.closest('[data-currency]')){options();render()}})

 const title=$('#pl-name')
 const saveButton=$('[data-draft]')
 const feedback=$('.ar-total output')
 title.oninput=()=>{saveButton.disabled=!selected.size;feedback.textContent=''}
 saveButton.onclick=()=>{
  const cost=unit=>services(selected).reduce((sum,s)=>sum+s[unit],0)
  try{
   const name=title.value.trim()||((plan.group==='mc'?'Minecraft':t('Бизнес','Business'))+' · '+(names[mode]||t('Свой вариант','Custom')))
   rmPlans.save({name,group:plan.group,ids:[...selected],text:input.value,doc,rub:cost('rub'),eur:cost('eur')})
   saveButton.disabled=true
   feedback.textContent=t('Сохранено в черновиках — ','Saved to drafts — ')+name
  }catch(error){
   feedback.textContent=error.message==='Limit'?t('Уже сохранено 40 черновиков. Удалите ненужный.','40 drafts saved. Delete one to continue.'):t('Не удалось сохранить. Скачайте ТЗ в TXT.','Storage unavailable. Download the TXT instead.')
  }
 }
 if(location.hash.startsWith('#plan-')){
  try{
   const draft=rmPlans.load().find(item=>item.id===location.hash.slice(6))
   if(!draft)throw Error()
   input.value=draft.text;direction.value=draft.group;title.value=draft.name
   $('form').requestSubmit()
   if(!plan)throw Error()
   const ids=P.codes(draft.ids).map(s=>s.key)
   choices=[...new Set([...choices,...ids])]
   selected=new Set(ids)
   mode=plan.plans.findIndex(ids=>ids.length===selected.size&&ids.every(id=>selected.has(id)))
   render()
   feedback.textContent=t('Открыт черновик. Цены обновлены по каталогу. Изменения можно сохранить отдельным вариантом.','Draft opened at current rates. Save changes as a new version.')
  }catch{
   $('form output').textContent=t('Черновик недоступен в этом браузере.','Draft unavailable in this browser.')
   root.scrollIntoView()
  }
 }
})()
