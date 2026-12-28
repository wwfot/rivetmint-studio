(() => {
 'use strict'
 const root=document.getElementById('config-app')
 if(!root)return
 const ru=document.documentElement.lang==='ru',t=(a,b)=>ru?a:b
 const esc=value=>String(value).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const qs=new URLSearchParams(location.search),mc=qs.get('area')!=='biz',area=mc?'mc':'biz'
 const name=(file)=>file+(ru?'':'-en')+'.html'
 const storageKey='rm.config.draft.'+area
 const headings=mc?[t('Сервер','Server'),t('Состав','Features'),t('Расчёт','Estimate')]:[t('Сфера','Industry'),t('Решения','Services'),t('Расчёт','Estimate')]
 const platforms=['Java','Bedrock','Crossplay'],cores=['Paper','Purpur','Fabric','NeoForge','Bedrock Dedicated Server']
 const modes=['Survival','Anarchy','RPG','SkyBlock',t('Свой режим','Custom mode')]
 const online=[t('До 50','Up to 50'),'51–100','101–500','501–1 000','1 000+']
 const mechanics=t(['Экономика','Кланы','Квесты','Аукцион','Данжи','Приваты','Рейтинги','Классы'],['Economy','Clans','Quests','Auction','Dungeons','Land claims','Leaderboards','Classes'])
 const modifiers=[t('По каталогу','Base scope'),t('С доработками','Extended'),t('Индивидуально','Bespoke')]
 const sectors=[
 [t('Ресторан или кафе','Restaurant or café'),'landing booking crm bot',t('Покажите меню с ценами, откройте бронь столиков и собирайте заявки на банкеты в одном месте.','Publish a priced menu, take table requests and keep all event inquiries in one place.')],
 [t('Интернет-магазин','Online store'),'shop integrations portal dashboard',t('Соберите каталог, синхронизируйте остатки и дайте покупателю следить за статусом заказа.','Build your product catalog, sync inventory and show customers their order status.')],
 [t('Салон красоты','Beauty salon'),'booking landing crm automation',t('Покажите работы мастеров. Клиент сам выберет услугу, время и получит подтверждение.','Show a portfolio and let visitors pick a service and a time slot with confirmation.')],
 [t('Строительная компания','Construction company'),'web slides crm dashboard',t('Объедините портфолио, запрос расчёта и подготовку коммерческих предложений.','Connect your portfolio and estimate requests with the proposal process.')],
 [t('Медицинская клиника','Medical clinic'),'web booking security qa',t('Сделайте расписание врачей доступным. Для работы с медицинскими данными отдельно согласуем хранение и доступ.','Publish appointment slots. Storage and access requirements for medical records need separate review.')],
 [t('Онлайн-школа','Online school'),'landing portal bot automation',t('Дайте ученику путь от описания курса до личного кабинета и напоминаний об уроках.','Connect the course page to a student dashboard and lesson reminders.')],
 [t('IT-проект','Tech product'),'ux apps qa technical',t('Сначала проверьте сценарий на прототипе. Затем соберите первую рабочую версию и протестируйте её.','Validate a user flow on a prototype, then build and test your first working version.')],
 [t('Другая сфера','Another industry'),'brand landing crm audit',t('Выберите задачу, с которой хотите начать. В описании укажите, кто и как будет пользоваться продуктом.','Choose a starting point and tell us who will use your product and how.')]
 ]
 const rates=mc?window.minecraftRates:window.businessServices.map(s=>({...s,name:s[ru?'ru':'en'].name,scope:s[ru?'ru':'en'].base}))
 const byId=new Map(rates.map(x=>[x.id,x]))
 const sectorNotes=[
 t('Меню выводим на сайте. Для брони уточним, как вести столики и интервалы. В CRM удобно отделить банкеты от обычных броней.','Use a landing page for the menu. Table inventory and time slots need checking before setup. A CRM keeps event inquiries separate.'),
 t('Магазин принимает заказ, интеграция сверяет остатки со складом. Кабинет пригодится для повторных покупок, отчёты — для контроля продаж.','A storefront takes orders and an integration checks stock. A portal helps repeat buyers and a dashboard tracks sales.'),
 t('Виджет записи покажет свободные часы. На лендинге разместим портфолио, а автоматизация напомнит о следующем визите.','Show free slots in a booking widget, add a portfolio to your landing page and automate reminders for future visits.'),
 t('На сайте показываем объекты и сметы. Презентацию менеджер отправит заказчику, в CRM сохранит договорённости.','Show completed builds and budgets online. Sales teams can send a proposal and log agreements in the CRM.'),
 t('На сайте полезны профили врачей. В записи ограничим поля до необходимых. Отдельно проверим роли и сценарий выбора времени.','Add doctor profiles to the website and keep booking fields to a minimum. Review access roles and test appointment selection.'),
 t('Лендинг представит программу. Кабинет покажет купленные курсы, бот напомнит о занятии. Интеграцию с учебной платформой обсудим отдельно.','The landing page outlines the syllabus, the account lists courses and a bot reminds learners about lessons. Learning platform integration needs a separate estimate.'),
 t('Прототип покажет первый сценарий пользователя. Веб-приложение позволит пройти его с реальными данными, тестирование выявит ошибки.','Use a prototype to test a flow. A web app runs the same flow on real data. QA checks what can go wrong.'),
 t('Начните с визуального стиля и страницы с формой. Если сайт уже есть, полезнее проверить путь до заявки и подключить CRM.','Start with an identity and a landing page. For an existing site, consider reviewing the inquiry flow and adding a CRM.')
 ]
 const extras={
  proxy:t('Прокси · отдельно','Proxy · separate quote'),db:t('База данных · отдельно','Database · separate quote'),infra:t('Резервные копии','Backups'),video:t('Анимация и трейлер','Animation & trailer')
 }
 const label=id=>extras[id]||byId.get(id)?.name||''
 const groups=[
 [t('Контент','Content'),'models builds textures video terrain design'],
 [t('Сеть, копии и проверки','Network, backups and checks'),'proxy db infra performance qa audit'],
 [t('Вокруг игры','Beyond the game'),'web forums launchers bots marketing support']
 ]
 const recommended=i=>sectors[i][1].split(' ')
 const fresh=()=>({area,platform:0,core:0,mode:0,players:0,sector:0,mechanics:[],extra:mc?[]:recommended(0).slice(0,2),qty:{},level:0})
 const state=fresh()
 const edit=qs.get('edit')==='1'&&window.RM8?.edit?.group===area?window.RM8.edit:null
 let step=edit?2:0,notes='',custom='',world,sceneKey='',previewAngle=0
 function restore(obj){
  if(!obj||obj.area!==area)return
  for(const [k,n] of Object.entries({platform:3,core:5,mode:5,players:5,sector:8,level:3}))
   if(Number.isInteger(obj[k])&&obj[k]>=0&&obj[k]<n)state[k]=obj[k]
  state.mechanics=mechanics.map((v,i)=>i).filter(i=>Array.isArray(obj.mechanics)&&obj.mechanics.includes(i))
  const allowed=mc?groups.flatMap(g=>g[1].split(' ')):rates.map(s=>s.id)
  if(Array.isArray(obj.extra))state.extra=allowed.filter(id=>obj.extra.includes(id))
  for(const {id} of rates)if(Number.isInteger(obj.qty?.[id])&&obj.qty[id]>=1&&obj.qty[id]<=20)state.qty[id]=obj.qty[id]
  if(edit&&typeof obj.custom==='string')custom=obj.custom.slice(0,100)
  if(edit&&typeof obj.notes==='string')notes=obj.notes.slice(0,640)
 }
 try {restore(edit?edit.state:JSON.parse(localStorage.getItem(storageKey)))} catch{}
 const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{}}
 function normalize(){
  if(!mc)return
  if(state.platform===1){state.core=4;state.extra=state.extra.filter(s=>!['proxy','launchers'].includes(s))}
  else if(state.core===4||state.platform===2&&state.core>1)state.core=0
 }
 const cost=(n,c)=>n.toLocaleString(ru?'ru-RU':'en-GB')+(c==='rub'?' ₽':' €')
 const prices=({rub,eur})=>ru?cost(rub,'rub')+' / '+cost(eur,'eur'):cost(eur,'eur')+' / '+cost(rub,'rub')
 const factor=()=>[1,1.3,1.75][state.level]
 function quote(){
  const units=new Map()
  function add(id,n=1){if(n)units.set(id,(units.get(id)||0)+n)}
  const bed=state.platform===1
  if(mc){
   add(bed?'bedrock':'packs')
   if(state.platform===2)add('qa')
   if(state.mode>=2)add('gamedesign')
   if(state.mode===3)add('terrain')
   if(state.players>=2)add('performance')
   if(state.players>=3)add('qa')
   add(bed?'bedrock':state.core>=2?'mods':'plugins-custom',state.mechanics.length)
  }
  for(const id of state.extra)if(!units.has(id)&&!['proxy','db'].includes(id))add(id)
  const list=[...units].map(([id,min])=>{
   const svc=byId.get(id),n=Math.max(min,state.qty[id]||0)
   return {...svc,min,n,rub:Math.ceil(svc.rub*n*factor()),eur:Math.ceil(svc.eur*n*factor()),days:svc.days*n}
  })
  const sum=k=>list.reduce((v,s)=>v+s[k],0)
  const d=Math.ceil(sum('days')*factor())
  return {list,rub:sum('rub'),eur:sum('eur'),days:d?d+'–'+Math.ceil(d*1.35)+' '+t('раб. дн.','working days'):'—'}
 }
 function hints(){
  const h=[]
  const separate=state.extra.filter(id=>['proxy','db'].includes(id))
  if(mc&&separate.length)h.push(t('По отдельной смете, сверх итога — ','Quoted separately, outside this total — ')+separate.map(label).join(', ')+'.')
  if(!mc){
   if(state.extra.includes('shop'))h.push(t('Онлайн-оплата не входит в базовый магазин. Укажите платёжный сервис в комментарии.','The base store excludes online payments. Name your payment provider in the notes.'))
   if(state.extra.includes('portal'))h.push(t('Для кабинета понадобится существующая авторизация и доступ к API.','The portal requires an existing sign-in system and an available API.'))
   if(state.extra.includes('booking'))h.push(t('Запись предполагает готовый сервис с доступными слотами. Лицензия оплачивается отдельно.','Bookings require an existing scheduling service. The subscription is separate.'))
  }else{
   if(state.platform===1)h.push(t('Для Bedrock используем BDS и аддоны. Первый аддон служит ориентиром для сметы. Java-плагины, Java-лаунчер и прокси исключены.','Bedrock uses BDS and add-ons. The estimate starts with one add-on. Java plugins, launchers and proxies are excluded.'))
   else if(state.platform===2)h.push(t('Рассчитываем Java-сервер с вашим совместимым мостом для Bedrock. Заложили проверку входа с двух изданий. Версии и авторизацию сверим отдельно.','Assumes a Java server with your compatible Bedrock bridge. Includes a cross-edition join test. Versions and authentication need review.'))
   else if(state.core>=2)h.push(t('Механики считаем как серверные моды. Клиентские зависимости и версии загрузчика уточним до сборки.','Mechanics are priced as server mods. We’ll confirm client dependencies and loader versions before setup.'))
   else h.push(t('Для каждой выбранной механики закладываем одну базовую задачу на собственном Java-плагине студии.','Each selected mechanic adds a base task for a Java plugin written by RivetMint.'))
   if(state.players>=2)h.push(t('Для этого онлайна добавили анализ производительности. Вместимость проверим нагрузочным тестом на выбранном оборудовании.','This player count adds performance analysis. Capacity must be verified by a load test on your hardware.'))
   if(state.players>=3)h.push(t('В смете есть отдельный сценарий тестирования. Обсудим разделение нагрузки между серверами.','Includes an extra test scenario. We should discuss splitting traffic across servers.'))
  }
  return h.map(x=>'<p class="cx-hint">'+x+'</p>').join('')
 }
 function brief(q){
  const summary=mc?[platforms[state.platform],cores[state.core],modes[state.mode],online[state.players]+' '+t('игроков','players')]:[sectors[state.sector][0]]
  const lines=[summary.join(' · ')]
  if(mc&&state.mode===4&&custom.trim())lines.push(t('Свой режим — ','Custom mode — ')+custom.trim())
  if(mc&&state.mechanics.length)lines.push(t('Механики — ','Mechanics — ')+state.mechanics.map(i=>mechanics[i]).join(', '))
  if(mc&&state.extra.length)lines.push(t('Дополнительно — ','Extras — ')+state.extra.map(label).join(', '))
  lines.push(modifiers[state.level]+' ×'+factor(),...q.list.map(s=>s.name+' × '+s.n+' · '+prices(s)),notes.trim(),t('Ориентир от ','Estimated from ')+prices(q)+' · '+q.days)
  return lines.filter(Boolean).join('\n')
 }
 const next=t('Продолжить','Continue')
 const done=t('В мой проект','Add to project')
 root.innerHTML=`<div class="cx-top">
 <a href="${ru?'index':'en'}.html">← ${t('Главная','Home')}</a>
 <div class="cx-switch">${['mc','biz'].map((g,i)=>`<a href="${name('config')}?area=${g}" ${g===area?'aria-current="page"':''}>${i?t('Бизнес','Business'):'Minecraft'}</a>`).join('')}</div>
 </div>
 <h1>${mc?t('Соберите сервер','Build your server'):t('Соберите проект','Build your project')}</h1>
 <div class="cx-layout">
 <div class="cx-questions"><div class="cx-path"></div><div id="cx-content"></div></div>
 <aside class="cx-aside">
 <div class="cx-scene"><canvas width="1040" height="620" role="img"></canvas><button type="button" class="cx-rotate" aria-label="${t('Повернуть мир на 90 градусов','Rotate world 90 degrees')}">↻</button></div>
 <div id="cx-total" aria-live="polite"></div><div class="cx-buttons"></div>
 </aside>
 </div>
 <div class="cx-reset"><button data-cx="reset:">${t('Начать заново','Start over')}</button><span hidden>${t('Сбросить настройки?','Reset these settings?')} <button data-cx="confirm:">${t('Да','Yes')}</button> <button data-cx="cancel:">${t('Нет','No')}</button></span></div>
 <div class="cx-mobile"><button class="cx-small" aria-label="${t('К модели проекта','Show project model')}"><canvas width="170" height="101" aria-hidden="true"></canvas></button><div class="cx-bar"></div></div>`
 const find=s=>root.querySelector(s)
 const canvas=find('canvas'),mini=find('.cx-small')
 find('.cx-small').onclick=()=>{
  const top=(document.querySelector('.rm-bar')?.getBoundingClientRect().height||0)+10
  scrollBy({top:canvas.getBoundingClientRect().top-top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  find('.cx-rotate').focus({preventScroll:true})
 }
 if(window.IntersectionObserver)new IntersectionObserver(([entry])=>mini.classList.toggle('cx-show',!entry.isIntersecting),{rootMargin:'-65px 0px 0px 0px'}).observe(canvas)
 
 const control=(group,index,text,on,disabled=false)=>`<button data-cx="${group}:${index}" aria-pressed="${on}" ${disabled?'disabled':''}>${on?'<span aria-hidden="true">✓</span> ':''}${text}</button>`
 const block=(label,content)=>`<fieldset><legend>${label}</legend><div class="cx-row">${content}</div></fieldset>`
 const options=(label,k,items,visible=()=>true)=>block(label,items.map((v,i)=>visible(i)?control(k,i,v,state[k]===i):'').join(''))
 const toggles=(label,ids)=>block(label,ids.map(id=>control('extra',id,extras[id]||byId.get(id).name,state.extra.includes(id))).join(''))
 function initial(){
  if(!mc)return options(t('Чем вы занимаетесь?','What best describes your business?'),'sector',sectors.map(s=>s[0]))+
    `<div class="cx-advice"><b>${t('С чего начать','Where to start')}</b><p>${sectors[state.sector][2]}</p><p>${t('Смена сферы подбирает две стартовые услуги заново. На следующем шаге можно изменить набор.','Changing your industry resets the selection to two starting services. Adjust them in the next step.')}</p></div>`
  return options(t('Издание','Edition'),'platform',platforms)+
   options(t('Ядро / загрузчик','Server / loader'),'core',cores,i=>state.platform===1?i===4:i<(state.platform===2?2:4))+
   options(t('Игровой режим','Game mode'),'mode',modes)+
   (state.mode===4?`<label class="cx-custom">${t('Как работает ваш режим?','How does your mode work?')}<input maxlength="100" value="${esc(custom)}" placeholder="${t('Например, кланы соревнуются за контроль островов','Example: clans compete for control of islands')}"></label>`:'')+
   options(t('Одновременный онлайн','Concurrent players'),'players',online)+hints()
 }
 function features(){
  if(!mc){
   const rec=recommended(state.sector)
   return `<p class="cx-hint">${sectorNotes[state.sector]}</p>`+toggles(t('Рекомендуем для вашей сферы','Recommended for your industry'),rec)+
    Object.entries({web:t('Сайты и приложения','Sites & apps'),design:t('Дизайн','Design'),tools:t('Рабочие процессы','Operations'),audit:t('Аудит и тестирование','Review & testing'),growth:t('Поддержка и поиск','Support & search')}).map(([k,v])=>toggles(v,rates.filter(s=>s.group===k&&!rec.includes(s.id)).map(s=>s.id))).join('')+hints()
  }
  const auto=new Set([state.mode===3?'terrain':'',state.players>=2?'performance':'',state.platform===2||state.players>=3?'qa':''])
  return block(t('Игровые механики','Game mechanics'),mechanics.map((v,i)=>control('mechanics',i,v,state.mechanics.includes(i))).join(''))+
   groups.map(([title,ids])=>toggles(title,ids.split(' ').filter(id=>!auto.has(id)&&!(state.platform===1&&['proxy','launchers'].includes(id))))).join('')+
   hints()
 }
 function review(q){
  return options(t('Сложность работ','Complexity'),'level',modifiers.map((v,i)=>v+' ×'+[1,1.3,1.75][i]))+
   `<p class="cx-note">${t('Коэффициент применяется ко всем работам. Оставьте ×1 для базового объёма, ×1.3 для расширенных сценариев или ×1.75 для нестандартных связей между системами.','The multiplier applies to all items. Use ×1 for the base scope, ×1.3 for extended flows and ×1.75 for bespoke system integrations.')}</p>
   <div class="cx-items">${q.list.map(s=>`<div class="cx-item"><div><b>${s.name}</b><span>${prices(s)}</span></div><div class="cx-count"><button data-cx="minus:${s.id}" aria-label="${t('Меньше','Less')} · ${s.name}" ${s.n<=s.min?'disabled':''}>−</button>${s.n}<button data-cx="plus:${s.id}" aria-label="${t('Больше','More')} · ${s.name}" ${s.n>=20?'disabled':''}>+</button></div><p>${t('Базовая единица','Base unit')} · ${s.scope} · ${prices(byId.get(s.id))}</p></div>`).join('')||t('Вернитесь к выбору услуг.','Go back and select a service.')}</div>
   <p class="cx-note">${t('Суммируем объёмы по ставкам каталога. Сроки считаем для последовательной работы с резервом до 35%. Точную смету и график подтвердим после обсуждения.','We add up units at catalog rates. The timeline assumes sequential work with a buffer of up to 35%. Final price and schedule require confirmation.')}${mc?t(' Сборка на Paper служит ориентиром и для других Java-ядер. Прокси и базу данных рассчитаем отдельно по схеме сети.',' Paper setup serves as a reference for other Java servers. Proxy and database setup require a separate network quote.'):''}</p>
   ${hints()}<label class="cx-notes">${t('Что ещё важно?','Anything else?')}<textarea maxlength="640" rows="3" placeholder="${mc?t('Версия игры, свои правила, готовые карты…','Game version, custom rules, existing maps…'):t('Цели, текущий сайт, интеграции…','Goals, existing website, integrations…')}">${esc(notes)}</textarea></label>
   <p class="cx-note">${t('Кнопка «В мой проект» заменит выбор в этом направлении. Вариант вместе с заметками сохранится в истории этого браузера. Отправки в студию пока не будет.','Adding to your project replaces selections in this category. Your version and notes are stored in this browser’s history of projects. Nothing is sent to the studio.')}</p>`
 }
 function draw(){
  normalize();save()
  const key=JSON.stringify([state.mechanics.length,state.core,state.mode,state.sector,state.extra,state.players,state.platform])
  if(world&&key!==sceneKey){sceneKey=key;world.update(state)}
  canvas.setAttribute('aria-label',(mc?t('Игровой мир','Game world'):sectors[state.sector][0])+' · '+previewAngle+'°')
  const q=quote(),canProceed=step===0||q.list.length>0
  const wasOpen=find('#cx-total details')?.open
  root.dataset.step=step
  find('.cx-path').innerHTML=headings.map((label,i)=>`<button data-cx="step:${i}" ${step===i?'aria-current="step"':''}><span>${i+1}</span> ${label}</button>`).join('')
  find('#cx-content').innerHTML=step===0?initial():step===1?features():review(q)
  const total=q.list.length?t('от ','from ')+prices(q):t('Выберите услуги','Choose services')
  const submit=`<button class="cx-submit" data-cx="next:" ${canProceed?'':'disabled'}>${step===2?done:next} <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M5 5h14v14"/></svg></button>`
  const back=step?`<button data-cx="back:">← ${t('Назад','Back')}</button>`:''
  find('#cx-total').innerHTML=`<strong>${total}</strong>
    <p>${t('Предварительно','Estimate')} · ${q.days}</p>
    <div class="cx-summary">${mc?[platforms[state.platform],cores[state.core],modes[state.mode],online[state.players]].join(' / '):sectors[state.sector][0]}</div>
    <details ${wasOpen?'open':''}><summary>${t('Состав проекта','Project scope')} · ${q.list.length}</summary>${q.list.map(s=>`<div><span>${s.name} × ${s.n}</span><b>${cost(ru?s.rub:s.eur,ru?'rub':'eur')}</b></div>`).join('')}</details>`
  find('.cx-buttons').innerHTML=back+submit
  find('.cx-bar').innerHTML=`<button data-cx="step:2" aria-label="${t('К расчёту','Review estimate')+' · '+total+' · '+q.days}"><strong>${q.list.length?t('от ','from ')+cost(ru?q.rub:q.eur,ru?'rub':'eur'):total}</strong><small>${q.days}</small></button>${submit}`
 }
 function jump(){
  find('.cx-path [aria-current]').focus({preventScroll:true})
  const target=matchMedia('(max-width:900px)').matches?(step===0?root:find('.cx-path')):find('.cx-layout')
  const top=(document.querySelector('.rm-bar')?.getBoundingClientRect().height||0)+10
  scrollBy({top:target.getBoundingClientRect().top-top,behavior:'instant'})
 }
 function accept(){
  const q=quote()
  if(!q.list.length)return
  const obj={group:area,ids:q.list.map(s=>s.id),title:mc?'Minecraft · '+modes[state.mode]:sectors[state.sector][0],brief:brief(q),rub:q.rub,eur:q.eur,days:q.days,state:{...JSON.parse(JSON.stringify(state)),notes,custom:state.mode===4?custom:''}}
  obj.lines=q.list.map(({name,n,rub,eur})=>({name,qty:n,rub,eur}))
  if(window.RM8?.accept)window.RM8.accept(obj)
  else {
   window.rmStore.replace(area,obj.ids,'config')
   document.querySelector('.rm-bar [data-panel=project]')?.click()
  }
 }
 root.addEventListener('input',e=>{if(e.target.matches('textarea'))notes=e.target.value;else if(e.target.matches('.cx-custom input'))custom=e.target.value})
 root.addEventListener('click',e=>{
  if(e.target.closest('.cx-rotate')){
   previewAngle=(previewAngle+90)%360;world?.rotate();draw();return
  }
  const b=e.target.closest('button[data-cx]')
  if(!b||b.disabled)return
  const key=b.dataset.cx,[cmd,val]=key.split(':'),n=Number(val)
  const prevStep=step,position=b.getBoundingClientRect().top
  if(['reset','cancel','confirm'].includes(cmd)){
   const pending=cmd==='reset'
   find('.cx-reset span').hidden=!pending;find('.cx-reset > button').hidden=pending
   if(cmd==='confirm'){Object.assign(state,fresh());step=0;custom='';notes='';draw();jump()}
   else find(pending?'[data-cx="cancel:"]':'.cx-reset > button').focus({preventScroll:true})
   return
  }
  if(cmd==='step')step=n
  else if(cmd==='next'){if(step===2){accept();return}step++}
  else if(cmd==='back')step--
  else if(cmd==='extra'||cmd==='mechanics'){
   const k=cmd==='extra'?val:n,list=state[cmd]
   if(list.includes(k))list.splice(list.indexOf(k),1);else list.push(k)
   if(cmd==='extra')delete state.qty[val]
  }else if(cmd==='plus'||cmd==='minus'){
   const entry=quote().list.find(s=>s.id===val)
   if(entry)state.qty[val]=Math.max(entry.min,Math.min(20,entry.n+(cmd==='plus'?1:-1)))
  }else if(cmd==='sector'){
   if(state.sector===n)return
   state.sector=n;state.extra=recommended(n).slice(0,2);state.qty={}
  }else if(['platform','core','players','mode','level'].includes(cmd))state[cmd]=n
  draw()
  if(prevStep!==step||cmd==='step'){jump();return}
  const el=find('[data-cx="'+key+'"]')
  if(!el)return
  const delta=el.getBoundingClientRect().top-position
  if(Math.abs(delta)>20)scrollBy({top:delta,behavior:'instant'})
  if(el.disabled)el.parentElement.querySelector('button:not(:disabled)')?.focus({preventScroll:true})
  else el.focus({preventScroll:true})
 })
 draw()
 import('./world.js?v=80').then(({makeWorld})=>{world=makeWorld(canvas,mini.querySelector('canvas'));draw()}).catch(()=>{
  canvas.closest('.cx-scene').classList.add('cx-static')
  find('.cx-rotate').hidden=true;mini.hidden=true
 })
})()
