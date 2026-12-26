(()=>{
'use strict'
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const lang=document.documentElement.lang,ru=lang==='ru',t=(a,b)=>ru?a:b
const suffix=t('.html','-en.html'),home=t('index.html','en.html'),paths={mc:'minecraft'+suffix,biz:'business'+suffix}
const shopLabel=t('Магазин плагинов','Plugin store'),shopURL='shop'+suffix
$('.rm-foot a[href^="minecraft"]')?.insertAdjacentHTML('afterend','<a href="'+shopURL+'">'+shopLabel+'</a>')
const builder='builder'+suffix,business=t('Бизнес','Business'),names={mc:'Minecraft',biz:business}
const store=window.rmStore,allLabel=t('Все','All'),project=t('Мой проект','My project'),guide=t('Подобрать услуги','Find services')
const arrow='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 19 19 5M5 5h14v14"/></svg>'
const tags=t('Услуги и цены','Services & pricing'),packs=t('Пакеты','Packages')
const text=(d,v)=>d?d.textContent=v:null
const normalize=v=>v.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]+/g,' ').trim()
const aliases={
 'mc:plugins-custom':'java kotlin paper spigot paper плагин джава фолия bungeecord velocity мини игры plugin',
 'mc:mods':'мод моды fabric forge neoforge mods', 'mc:textures':'texture pack ресурспак текстурпак gui',
 'mc:models':'3д 3d blockbench', 'mc:gamedesign':'экономика баланс gdd', 'mc:bedrock':'бедрок аддоны addons',
 'mc:builder':'server', 'mc:packs':'smp survival выживание сборка ядро запуск',
 'mc:bots':'дискорд телеграм discord telegram', 'mc:video':'трейлер монтаж trailer промо', 'mc:qa':'баги дюпы crossplay',
 'mc:performance':'лаги оптимизация tps mspt', 'mc:infra':'linux devops хостинг velocity бэкапы', 'mc:design':'лого логотип скин дизайн',
 'mc:builds':'спавн хаб арена стройка лобби', 'mc:terrain':'терраформинг биомы остров', 'mc:web':'магазин личный кабинет сайт донат',
 'biz:booking':'бронирование расписание запись', 'biz:landing':'лендинг landing', 'biz:bot':'telegram телеграм бот',
 'biz:shop':'магазин ecommerce корзина', 'biz:ux':'ui ux дизайн', 'biz:brand':'дизайн лого логотип', 'biz:seo':'seo'
}
const items=[]
for(const [group,list] of [['mc',window.minecraftRates],['biz',window.businessServices]]){
 for(const raw of list){
  const key=group+':'+raw.id,d=raw[lang]
  const title=d?.name||raw.name,scope=d?.base||raw.scope
  const href=paths[group]+'#'+(group==='biz'?'service-':'')+raw.id
  items.push({...raw,key,group,title,scope,href,terms:normalize([title,names[group],raw.id,scope,aliases[key],d?.intro,...d?.jobs||[]].join(' '))})
 }
}
const byKey=new Map(items.map(item=>[item.key,item]))
const codes=keys=>[...new Set(keys)].map(k=>byKey.get(k)).filter(Boolean)
const chosen=()=>codes(store.all())
const total=(list,currency)=>list.reduce((v,s)=>v+s[currency],0)
let money=t('rub','eur')
try{if(['rub','eur'].includes(localStorage.getItem('rm.money')))money=localStorage.getItem('rm.money')}catch{}
const fmt=(n,unit=money)=>unit==='rub'?n.toLocaleString('ru-RU')+' ₽':n.toLocaleString('ru-RU')+' €'
const from=t('от ','from ')
const price=list=>from+fmt(total(list,money))
const both=list=>price(list)+' / '+from+fmt(total(list,money==='rub'?'eur':'rub'),money==='rub'?'eur':'rub')
const packsData=Object.entries(window.rivetPacks.packs).flatMap(([group,sets])=>sets.map(([id,ids,title,copy])=>({id,group,title,copy,list:codes(ids.map(k=>group+':'+k)),url:paths[group]+'?kit='+id+'#bundles'})))
const section=$('#rm-top')
let category='mc'
const heart=s=>`<button data-fav="${s.key}" aria-label="${t('Избранное','Save')} · ${s.title}">♡</button>`
const plus=s=>`<button class="rm-add" data-toggle="${s.key}" aria-pressed="false" aria-label="${t('Добавить','Add')} ${s.title}">+</button>`
const row=(s,details=false)=>`<div class="rm-row"><a href="${s.href}"><span><small>${names[s.group]}</small><b>${s.title}</b>${details?`<em>${s.scope}</em>`:''}</span><strong>${price([s])}</strong></a>${heart(s)}${plus(s)}</div>`
function badgeArt(s){
 const biz=s.group==='biz',count=biz?7:3,pos=biz?window.businessServices.findIndex(v=>v.id===s.id):s.art
 return `<i class="rm-picture ${s.group}" style="background-position:${pos%count*100/(count-1)}% ${Math.floor(pos/count)*100/(biz?2:3)}%" aria-hidden="true"></i>`
}
function popular(){
 if(!section)return
 const ids=category==='mc'?['plugins-custom','packs','design','launchers']:['landing','shop','booking','brand']
 section.innerHTML=codes(ids.map(k=>category+':'+k)).map(s=>row(s,true).replace('<span>',badgeArt(s)+'<span>')).join('')+`<a class="rm-more"  href="${paths[category]}">${tags} · ${names[category]} ${arrow}</a><a class="rm-more" href="packages${suffix}?area=${category}">${t('Сравнить пакеты','Compare packages')} ${arrow}</a>`
}
all('[data-top]').forEach(btn=>btn.onclick=()=>{
 category=btn.dataset.top
 all('[data-top]').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)))
 popular();refresh()
})
const panel=document.createElement('dialog')
panel.id='rm-panel'
panel.setAttribute('aria-labelledby','rm-name')
document.body.append(panel)
const pane=(title,body)=>`<div class="rm-frame"><div class="rm-cap"><h2 id="rm-name">${title}</h2><button class="rm-x" data-close aria-label="${t('Закрыть','Close')}">×</button></div><div class="rm-body">${body}</div></div>`
let page='',returnTo=null,query='',branch='',limit='',order='base'
const go=(view,title,style='rm-outline')=>`<button class="${style}" data-panel="${view}">${title} ${arrow}</button>`
const nav=(href,title)=>`<a href="${href}">${title}${arrow}</a>`
const discord=nav('https://discord.gg/U5yGSvmCv','Discord')
const routeBtns=()=>`<div class="rm-options">${nav(paths.mc,'Minecraft')}${nav(paths.biz,business)}</div>`
const calcLinks=()=>`<div class="rm-options">${nav('desk'+suffix+'#saved',t('Избранное','Saved'))}${nav(builder,t('Конструктор Minecraft','Minecraft builder'))}${nav(paths.biz+'#estimate',t('Смета для бизнеса','Business estimate'))}</div>`
const trail=[]
function open(id,opener,back=false){
 if(!panel.open)trail.length=0
 else if(!back&&page!==id)trail.push({page,top:$('.rm-body').scrollTop,target:opener?.dataset.panel})

 if(!panel.open)returnTo=opener||document.activeElement
 page=id
 let body=''
 panel.dataset.view=id
 if(id==='explore')body=pane(tags,'<div class="rm-map">'+routeBtns()+'</div>'+
 `<div class="v8-fast">${[['mc',['plugins-custom','mods','packs']],['biz',['web','brand','crm']]].map(([g,keys])=>'<div>'+(g==='mc'?nav(shopURL,shopLabel):'')+keys.map(k=>{const s=byKey.get(g+':'+k);return nav(s.href,s.title)}).join('')+nav('config'+suffix+'?area='+g,t('Рассчитать','Get estimate'))+'</div>').join('')}</div>`+`<div class="rm-actions">${nav("desk"+suffix+"#compare",t("Сравнить услуги","Compare services"))}${go('search',t('Поиск по услугам','Search services'),'rm-primary')}${go('guide',guide)}</div><h3>${t('Быстрый доступ','Quick links')}</h3>`+calcLinks())
 if(id==='map'){
  syncLang()
  body=pane(t('Меню','Menu'),`<nav class="rm-map">
   <div class="rm-toolbar">${nav(home,t('Главная','Home'))}${$('#theme')?'<button data-theme-switch>'+t('Сменить тему','Switch theme')+'</button>':''}<a id="alt17" href="#">${t('English','Русский')}</a></div>
   ${routeBtns()}
   <div class="menu17">${go('search',t('Поиск по сайту','Search the site'))}${nav(shopURL,shopLabel)}${nav('packages'+suffix,packs)}${go('guide',guide)}${nav('config'+suffix,t('Конфигуратор','Planner'))}${nav('tools'+suffix,t('Инструменты','Tools'))}</div>
   <div class="user17">${nav('desk'+suffix+'#account',t('Личный кабинет','Workspace'))}${go('project',project+' · '+chosen().length)}${nav('desk'+suffix+'#saved',t('Избранное','Saved'))}${nav('desk'+suffix+'#orders',t('Мои заявки','Requests'))}</div>
   <div class="menu17">${nav('studio'+suffix,t('Студия','Studio'))}${nav('team'+suffix,t('Команда и условия','Team & terms'))}</div>
   <div class="talk17">${go('contact',t('Обсудить проект','Discuss a project'))}</div>
  </nav>`)
 }
 if(id==='contact')body=pane(t('Обсудить проект','Discuss a project'),`<p>${t('Оставьте заявку на сайте или напишите в Discord. Для заявки достаточно описания задачи и контакта.','Leave an enquiry here or message us on Discord. All we need is your brief and contact details.')}</p><div class="rm-actions">${nav("desk"+suffix+"#orders",t("Заявки и поддержка","Requests and support"))}${discord}${go('project',project)}</div>`+calcLinks())
 if(id==='search'){
  body=pane(t('Поиск по сайту','Site search'),`<input id="rm-q" type="search" inputmode="search" aria-label="${t('Поиск по сайту','Site search')}" placeholder="${t('Плагины, MintSupply, заявки…','Plugins, MintSupply, requests…')}">
  <div class="rm-tabs">${[['',allLabel],['mc','Minecraft'],['biz',business]].map(([k,name])=>`<button data-branch="${k}" aria-pressed="${branch===k}">${name}</button>`).join('')}</div>
  <div class="rm-controls"><select aria-label="${t('Порядок','Order')}" id="rm-order"><option value="base">${t('Порядок','Default')}</option><option value="low">${t('Дешевле','Lowest first')}</option><option value="high">${t('Дороже','Highest first')}</option></select><input id="rm-budget" type="number" min="0" inputmode="numeric" aria-label="${t('Максимум','Maximum')}" placeholder="${t('До','Max')} ${money==='rub'?'₽':'€'}"><button data-currency aria-label="${t('Сменить валюту','Change currency')}">${money==='rub'?'₽':'€'}</button></div>
  <div class="rm-sub"><output id="rm-count" aria-live="polite"></output><button data-reset>${t('Сбросить','Reset')}</button></div><div id="rm-results"></div><div class="rm-bottom">${go('project',project,'rm-primary')}<strong data-subtotal></strong></div>`)
 }
 if(id==='guide'){step=0;body=pane(guide,'<div id="rm-guide"></div>')}
 if(id==='project')body=pane(project,'<div id="rm-summary"></div>')
 if(id==='compare')body=pane(t('Сравнение пакетов','Compare packages'),comparison())
 panel.innerHTML=body
 if(id==='map')$('#alt17').href=$('.rm-lang').href
 if(trail.length){
  $('.rm-cap').insertAdjacentHTML('afterbegin','<button class="prev17" aria-label="'+t('Назад','Back')+'">'+arrow+'</button>')
  $('.prev17').onclick=()=>{
   const last=trail.pop()
   open(last.page,null,true)
   $('.rm-body').scrollTop=last.top
   if(last.target) panel.querySelector('[data-panel="'+last.target+'"]')?.focus({preventScroll:true})
  }
 }
 if(!panel.open)panel.showModal()
 $('.rm-body').scrollTop=0
 if(id==='search'){
  const q=$('#rm-q'),budget=$('#rm-budget'),sort=$('#rm-order')
  q.value=query;budget.value=limit;sort.value=order
  q.oninput=()=>{query=q.value;results()}
  q.onkeydown=e=>{
   if(e.isComposing)return
   if(e.key==='Enter'){e.preventDefault();$('#rm-results a')?.click()}
  }
  $('.rm-body').onkeydown=e=>{
   if(!['ArrowDown','ArrowUp'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return
   const rows=[q,...all('#rm-results a')]
   const i=rows.indexOf(e.target)
   if(i<0)return
   e.preventDefault()
   const target=rows[Math.max(0,Math.min(rows.length-1,i+(e.key==='ArrowDown'?1:-1)))]
   target.focus({preventScroll:true})
   target.scrollIntoView({block:'nearest'})
  }
  budget.oninput=()=>{limit=budget.value;results()}
  sort.onchange=()=>{order=sort.value;results()}
  results();q.focus()
 }else{
  $('.rm-x').focus()
  if(id==='guide')wizard()
  if(id==='project')summary()
 }
 refresh()
}
function results(){
 const words=normalize(query).split(' ')
 const filtered=items.filter(s=>(!branch||s.group===branch)&&(limit===''||s[money]<=+limit)&&words.every(w=>s.terms.includes(w)))
 if(order!=='base')filtered.sort((a,b)=>(a[money]-b[money])*(order==='low'?1:-1))
 else if(query)filtered.sort((a,b)=>Number(normalize(b.title).includes(normalize(query)))-Number(normalize(a.title).includes(normalize(query))))
 const links=[
  ['supply'+suffix,'MintSupply','minecraft плагин plugin скупщик торговля меню npc vault lite бесплатно скачать download'],
  ['supply-pro'+suffix,'MintSupply Pro','minecraft плагин plugin скупщик торговля меню npc рынок market спрос'],
  [shopURL+'#welcome','MintWelcome','приветствие welcome greeting вход'],
  [shopURL+'#coords','MintCoords','координаты position coords xyz'],
  [shopURL+'#links','MintLinks','ссылки links правила discord'],
  [shopURL,shopLabel,'minecraft java paper spigot плагин плагины бесплатные скачать магазин plugins free shop download'],
  [builder,t('Конструктор Minecraft','Minecraft builder'),'minecraft сборка конструктор builder'],
  ['desk'+suffix+'#account',t('Профиль и вход','Profile and sign-in'),'войти вход регистрация логин профиль кабинет аккаунт библиотека profile login account register library'],
  ['desk'+suffix+'#orders',t('Заявки и поддержка','Requests & support'),'заявки статус поддержка кабинет контакт requests contact support account status'],
  ['desk'+suffix+'#saved',t('Избранное','Saved'),'избранное saved favourites'],
  ['tools'+suffix,t('Инструменты','Tools'),'tools инструменты'],
  ['packages'+suffix,packs,'пакеты packages'],
  ['config'+suffix,t('Конфигуратор','Planner'),'расчет смета estimate planner конфигуратор'],
  ['team'+suffix,t('Команда и условия','Team & terms'),'команда условия team terms']
 ]
 const hits=limit===''&&normalize(query).length>=2?links.filter(([url,title,terms],i)=>
  (!branch||(branch==='mc'&&i<7))&&words.every(w=>normalize(title+' '+terms).includes(w))):[]
 text($('#rm-count'),t('Найдено','Results')+' '+(filtered.length+hits.length)+' / '+(items.length+hits.length))
 const quick=hits.map(([url,title])=>'<div class="rm-row"><a href="'+url+'"><span><small>RivetMint</small><b>'+title+'</b></span>'+arrow+'</a></div>').join('')
 $('#rm-results').innerHTML=quick+filtered.map(s=>row(s)).join('')||'<p>'+t('Совпадений нет. Измените запрос или бюджет.','No matches. Change your search or budget.')+'</p>'
 refresh()
}
const plans={
 mc:[
 [t('Открыть сервер','Launch a server'),'packs plugins-custom qa'],
 [t('Добавить новый режим','Add a game mode'),'minigames builds qa'],
 [t('Подготовить новый сезон','Start a new season'),'gamedesign plugins-custom video'],
 [t('Разобраться с лагами','Investigate lag'),'performance infra'],
 [t('Собрать модпак','Make a modpack'),'mods launchers qa'],
 [t('Обновить визуальный стиль','Refresh the look'),'design textures models']],
 biz:[
 [t('Представить компанию','Present my business'),'web brand'],
 [t('Принимать заявки','Collect leads'),'landing crm'],
 [t('Запустить интернет-магазин','Sell online'),'shop integrations'],
 [t('Открыть онлайн-запись','Take bookings'),'booking landing'],
 [t('Автоматизировать продажи','Automate sales'),'crm automation dashboard'],
 [t('Улучшить текущий сайт','Improve an existing website'),'audit technical seo']]
}
let step=0,area='',task=0,selected=[]
function wizard(){
 const choices=step?plans[area].map(p=>p[0]):['Minecraft',business]
 const list=step===2?codes(plans[area][task][1].split(' ').map(id=>area+':'+id)):[]
 $('#rm-guide').innerHTML=`<small>${step+1} / 3</small><h3>${[t('Для кого проект?','Who is it for?'),t('Что хотите сделать?','What is the goal?'),plans[area]?.[task]?.[0]][step]}</h3>
 ${step<2?`<div class="rm-options">${choices.map((title,i)=>`<button data-answer="${i}">${title} ${arrow}</button>`).join('')}</div>`:
 `<p>${t('Предлагаем начать с этих услуг. Оставьте только то, что нужно.','We suggest these services. Keep only the ones you need.')}</p>
 ${list.map(s=>`<label class="rm-check"><input type="checkbox" value="${s.key}" ${selected.includes(s.key)?'checked':''}><span><b>${s.title}</b><em>${s.scope}</em></span><strong>${price([s])}</strong></label>`).join('')}
 <h3 id="rm-sum">${both(codes(selected))}</h3><button class="rm-primary" data-accept>${t('Добавить в проект','Add to project')} ${arrow}</button>`}
 ${step?'<div><button data-prev>← '+t('Назад','Back')+'</button></div>':''}`
 $('.rm-body').scrollTop=0
 if(step===2)all('.rm-check input').forEach(box=>box.onchange=()=>{
  selected=all('.rm-check input:checked').map(i=>i.value)
  text($('#rm-sum'),both(codes(selected)))
  $('[data-accept]').disabled=!selected.length
 })
}
const defaultCurrency=()=>money==='rub'?'₽':'€'
const line=(list)=>list.map(s=>s.title+' · '+both([s])+'\n'+s.scope).join('\n\n')
function summary(){
 const list=chosen()
 const groups=['mc','biz'].map(g=>{
  const part=list.filter(s=>s.group===g)
  if(!part.length)return ''
  const configured=window.RM8?.configured(g)
  const url=configured?'config'+suffix+'?area='+g+'&edit=1':(g==='mc'?builder:paths.biz)+'?service='+part.map(s=>s.id).join(',')+(g==='mc'?'':'#estimate')
  return `<h3>${names[g]}</h3>${part.map(s=>row(s,true)).join('')}${nav(url,(configured?t('Параметры','Options'):t('Подробный бриф','Detailed brief'))+' · '+names[g])}`
 }).join('')
 $('#rm-summary').innerHTML=list.length?`
 <div class="rm-sub"><span>${t('Стартовая стоимость','Starting price')}</span><button data-currency aria-label="${t('Сменить валюту','Change currency')}">${defaultCurrency()} ⇄</button></div>
 <strong class="rm-total">${window.RM8?.price()||both(list)}</strong>
 ${window.RM8?.panel()||""}
 <p>${t('Учитываем настройки конфигуратора. Цену уточним по брифу. По ссылке передаётся только список услуг.','Planner options are included. We confirm pricing after review. Shared links include service IDs only.')}</p>
 <div class="rm-actions"><button data-export="copy" class="rm-primary">${t('Скопировать смету','Copy estimate')}</button><button data-export="link" class="rm-outline">${t('Поделиться','Share')}</button><button data-export="save">${t('Скачать TXT','Save TXT')}</button></div><span role="status" id="rm-status"></span>
 ${groups}<div class="rm-actions">${go('search',t('Добавить ещё','Add more'))}${discord}<button data-clear>${t('Очистить','Clear')}</button></div>`:
 `<h3>${t('Соберите свою смету','Build your estimate')}</h3><p>${t('Нажмите «+» рядом с услугой, чтобы добавить её в проект. Можно совместить задачи для бизнеса и Minecraft.','Use + next to any service. Combine Minecraft and business tasks in one project.')}</p><div class="rm-actions">${nav('desk'+suffix,t('Мои проекты','Workspace'))}${go('guide',guide,'rm-primary')}${go('search',tags)}</div>`
}
async function exportProject(type){
 const list=chosen()
 const url=new URL(home,location.href)
 url.searchParams.set('selection',list.map(s=>s.key).join(','))
 const data=type==='link'?url.href:window.RM8?.text()||['RivetMint',...['mc','biz'].map(g=>{const part=list.filter(s=>s.group===g);return part.length?names[g]+'\n'+line(part):''}),t('Стартовая стоимость','Starting price')+' · '+both(list),'https://discord.gg/U5yGSvmCv'].filter(Boolean).join('\n\n')
 const status=$('#rm-status')
 if(type==='save'){
  const blob=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/plain;charset=utf-8'}))
  const a=document.createElement('a');a.href=blob;a.download='RivetMint.txt';a.click();setTimeout(()=>URL.revokeObjectURL(blob),5000);return
 }
 try{await navigator.clipboard.writeText(data);text(status,type==='link'?t('Ссылка на подборку скопирована','Selection link copied'):t('Смета скопирована','Estimate copied'))}
 catch{const box=document.createElement('textarea');box.readOnly=true;box.value=data;box.setAttribute('aria-label',project);status.textContent=t('Скопируйте текст вручную','Copy manually');status.append(box);box.select()}
}
const currentUrl=new URL(location.href)
let compare=[],packFilter=['mc','biz'].includes(currentUrl.searchParams.get('area'))?currentUrl.searchParams.get('area'):''
const packageBox=$('#rm-packs')
function packageView(){
 if(!packageBox)return
 const selected=packsData.filter(p=>compare.includes(p.id))
 const list=packsData.filter(p=>!packFilter||packFilter===p.group)
 packageBox.innerHTML=`<div class="rm-tabs">${[['',allLabel],['mc','Minecraft'],['biz',business]].map(([k,n])=>`<button data-pack-filter="${k}" aria-pressed="${packFilter===k}">${n}</button>`).join('')}</div>
 <div class="rm-pair"><span>${selected.length?selected.map(p=>p.title).join(' + '):t('Выберите два пакета для сравнения','Choose two packages to compare')}</span><button class="rm-primary" data-panel="compare" ${selected.length===2?'':'disabled'}>${t('Сравнить','Compare')} · ${selected.length}/2</button></div>
 ${list.map(p=>`<article><div>${window.RM8?.art(p)||""}<small>${names[p.group]}</small><h2>${p.title}</h2></div><div><p>${p.copy}</p><div class="rm-tags">${p.list.map(s=>`<span>${s.title}</span>`).join('')}</div></div>
 <div><strong>${both(p.list)}</strong><a href="${p.url}">${t('Настроить','Customise')} ${arrow}</a><button aria-pressed="${compare.includes(p.id)}" data-compare="${p.id}">${compare.includes(p.id)?t('✓ В сравнении','✓ Comparing'):t('+ Сравнить','+ Compare')}</button></div></article>`).join('')}`
}
function comparison(){
 const pair=compare.map(k=>packsData.find(p=>p.id===k))
 const union=codes(pair.flatMap(p=>p.list.map(s=>s.key)))
 const cost=Math.abs(total(pair[0].list,money)-total(pair[1].list,money))
 return `<p>${t('Разница в стартовой стоимости','Difference in starting price')} · ${fmt(cost)}</p><div class="rm-compare">
 <div>${pair.map(p=>`<strong>${p.title}<br>${price(p.list)}</strong>`).join('')}</div>
 ${union.map(s=>`<div><span>${s.title}</span>${pair.map(p=>`<b>${p.list.includes(s)?fmt(s[money]):'—'}</b>`).join('')}</div>`).join('')}
 <div>${pair.map(p=>`<button class="rm-primary" data-use="${p.id}">${t('Выбрать','Choose')}</button>`).join('')}</div></div>`
}
function refresh(){
 const list=chosen()
 const badge=$('.rm-project b');text(badge,list.length);badge.hidden=!list.length
 $('.rm-project').setAttribute('aria-label',project+' · '+list.length)
 all('[data-toggle]').forEach(btn=>{
  const s=byKey.get(btn.dataset.toggle);if(!s)return
  const on=list.includes(s)
  btn.setAttribute('aria-pressed',String(on))
  btn.setAttribute('aria-label',(on?t('Убрать из проекта','Remove from project'):t('Добавить в проект','Add to project'))+' · '+s.title)
  btn.textContent=btn.hasAttribute('data-full')?(on?t('✓ В проекте','✓ Selected'):t('+ В проект','+ Add to project')):on?'✓':'+'
 })
 text($('[data-subtotal]'),list.length?window.RM8?.price(true)||price(list):'');window.RM8?.refresh()
}
const incoming=codes((currentUrl.searchParams.get('selection')||'').split(','))
function imported(){
 page='import'
 panel.innerHTML=pane(t('Подборка услуг','Shared selection'),`<h3>${both(incoming)}</h3>${incoming.map(s=>row(s,true)).join('')}<button class="rm-primary" data-import>${t('Добавить в мой проект','Add to my project')}</button>`)
 panel.showModal()
}
panel.onclose=()=>{page='';if(returnTo?.isConnected)returnTo.focus({preventScroll:true});all('[data-panel]').forEach(b=>b.setAttribute('aria-expanded','false'))}
function syncLang(){
 const alt=$('.rm-lang')
 const orig=$('header .switch')
 const u=new URL(alt.href)
 u.hash=orig?.hash||location.hash
 u.search=orig?.search||location.search
 alt.href=u.href
}
syncLang()
window.addEventListener('hashchange',syncLang)
$('.rm-lang').addEventListener('click',syncLang)
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!$('dialog[open]')&&!e.target.matches('input,textarea,select')&&!$('#finder')){
 e.preventDefault();open('search')
 }
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a')
 if(!b){if(e.target===panel)panel.close();return}
 const d=b.dataset
 if(b.tagName==='A'&&panel.contains(b))panel.close()
 if(d.panel){b.setAttribute('aria-expanded','true');open(d.panel,b)}
 if('close' in d)panel.close()
 if('themeSwitch' in d){$('#theme')?.click();panel.close()}
 if(d.toggle){
  const key=d.toggle
  store.toggle(key)
  if(page==='project'&&panel.open){
    const offset=$('.rm-body').scrollTop
    summary();refresh();$('.rm-body').scrollTop=offset;$('.rm-x').focus({preventScroll:true})
  }
 }
 if('branch' in d){
  branch=d.branch;all('[data-branch]').forEach(a=>a.setAttribute('aria-pressed',String(a===b)));results()
 }
 if('reset' in d){limit=query=branch='';order='base';open('search')}
 if('currency' in d){
  money=money==='rub'?'eur':'rub';limit=''
  try{localStorage.setItem('rm.money',money)}catch{}
  popular();packageView();open(page)
 }
 if('answer' in d){
  if(step===0)area=d.answer==='0'?'mc':'biz'
  else {task=+d.answer;selected=plans[area][task][1].split(' ').map(id=>area+':'+id)}
  step++;wizard();$('#rm-guide button,#rm-guide input')?.focus({preventScroll:true})
 }
 if('prev' in d){step--;wizard();$('#rm-guide button')?.focus({preventScroll:true})}
 if('accept' in d||'import' in d||'use' in d){
  const keys=d.use?packsData.find(p=>p.id===d.use).list.map(s=>s.key):'import' in d?incoming.map(s=>s.key):selected
  store.save([...store.all(),...keys]);open('project')
 }
 if('export' in d)exportProject(d.export)
 if('clear' in d){b.textContent=t('Подтвердить очистку','Confirm clear');delete d.clear;d.confirm=''}
 else if('confirm' in d){store.save([]);open('project')}
 if('packFilter' in d){packFilter=d.packFilter;history.replaceState(null,'',location.pathname+(packFilter?'?area='+packFilter:''));syncLang();packageView();$('[data-pack-filter="'+packFilter+'"]').focus({preventScroll:true})}
 if('compare' in d){
  const top=b.getBoundingClientRect().top
  compare=compare.includes(d.compare)?compare.filter(k=>k!==d.compare):[...compare.slice(-1),d.compare]
  packageView()
  const next=$('[data-compare="'+d.compare+'"]');next.focus({preventScroll:true})
  window.scrollBy(0,next.getBoundingClientRect().top-top)
 }
})
const mcList=$('#cards')
if(mcList){
 all('#cards .card').forEach(el=>{
  const s=byKey.get('mc:'+el.id)
  if(s)el.insertAdjacentHTML('beforeend',plus(s))
 })
}
const detail=$('#detail')
if(detail&&$('#make-brief')){
 const control=document.createElement('button')
 control.type='button';control.dataset.full='';control.className='rm-include'
 const update=()=>{
  control.dataset.toggle='mc:'+($('#services').dataset.service||detail.dataset.code||'')
  refresh()
 }
 $('#scope').before(control)
 new MutationObserver(update).observe(detail,{attributes:true,attributeFilter:['data-code']})
 update()
}
for(const btn of all('[data-panel]'))btn.setAttribute('aria-haspopup','dialog')
addEventListener('rmchange',refresh)
window.RMPortal={items,byKey,codes,chosen,both,price,open,refresh,summary,panel,get money(){return money},get view(){return page}}
popular();packageView()
if(incoming.length)imported()
if(location.hash==='#services'&&section)open('search')
if(location.hash==='#brief'&&section)open('contact')
refresh()
})()
