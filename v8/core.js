(()=>{
'use strict'
const P=window.RMPortal,S=window.rmStore,ru=document.documentElement.lang==='ru',t=(a,b)=>ru?a:b
const $=(s,d=document)=>d.querySelector(s),all=(s,d=document)=>[...d.querySelectorAll(s)]
const url=n=>n+t('.html','-en.html'),desk=url('desk'),cfg=url('config'),home=t('index.html','en.html'),dash=$('#dashboard')
const get=(key,alt)=>{try{return JSON.parse(localStorage.getItem('rm8.'+key))??alt}catch{return alt}}
const put=(key,data)=>{try{localStorage.setItem('rm8.'+key,JSON.stringify(data));return true}catch{say(t('Хранилище недоступно. Скачайте PDF.','Storage unavailable. Please download your PDF.'));return false}}
const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';')
const svg=d=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
const heart=svg('M12 21 3 12C-2 5 7 -1 12 6 17 -1 26 5 21 12Z')
const labels={...P.names,mc:'Minecraft',biz:t('Бизнес','Business'),roblox:'Roblox',games:t('Игры','Games'),auto:t('Автоматизация','Automation')},groups=Object.keys(labels)
let saved=get('history',[]),fav=get('saved',[]),configs=get('configs',{}),pair=get('pair',['mc:plugins-custom','mc:mods'])
const params=new URLSearchParams(location.search)
const match=c=>c?.ids?.length&&c.ids.every(id=>S.group(c.group).includes(id))
const current=()=>groups.map(g=>configs[g]).filter(match)
const unpriced=()=>P.chosen().filter(s=>!current().some(c=>s.group===c.group&&c.ids.includes(s.id)))
const sum=(list,unit)=>list.reduce((v,s)=>v+s[unit],0)
const money=(n,u)=>Math.round(n).toLocaleString('ru-RU')+(u==='rub'?' ₽':' €')
const total=(list,short=false)=>[P.money,P.money==='rub'?'eur':'rub'].slice(0,short?1:2).map(u=>t('от ','from ')+money(sum(list,u),u)).join(' / ')
const price=short=>total([...current(),...unpriced()],short)
const text=()=>['RivetMint · '+t('Предварительная смета','Preliminary estimate'),...current().map(c=>c.title+' · '+total([c])+'\n'+c.brief),...unpriced().map(s=>labels[s.group]+' · '+s.title+' · '+total([s])+'\n'+s.scope),P.chosen().length?t('Всего ','Total ')+price():'','https://discord.gg/U5yGSvmCv'].filter(Boolean).join('\n\n')
function orderSnapshot(){
 const items=[]
 const add=(line,group,term)=>items.push({
  ...(line.sourceId?{sourceId:line.sourceId}:{}),name:line.name,direction:labels[group],qty:line.qty,rub:line.rub,eur:line.eur,term:String(term||t('Уточняется','To be confirmed'))
 })
 for(const c of current()){
  // Older saved projects only have a configured total.
  if(Array.isArray(c.lines)&&c.lines.length&&sum(c.lines,'rub')===c.rub&&sum(c.lines,'eur')===c.eur){
   for(const line of c.lines)add(line,c.group,c.days)
  }else add({name:c.title,qty:1,rub:c.rub,eur:c.eur},c.group,c.days)
 }
 for(const s of unpriced()){
  add({sourceId:s.key,name:s.title,qty:1,rub:s.rub,eur:s.eur},s.group,s.days?s.days+t(' раб. дн.',' working days'):'')
 }
 const rub=sum(items,'rub'),eur=sum(items,'eur')
 const valid=n=>Number.isFinite(n)&&n>=0
 if(!valid(rub)||!valid(eur)||items.some(i=>!valid(i.rub)||!valid(i.eur)||!Number.isInteger(i.qty)||i.qty<1||typeof i.name!=='string'||!i.direction))throw Error('Invalid estimate')
 return {lang:t('ru','en'),items,rub,eur}
}
const editURL=g=>cfg+'?area='+g+'&edit=1'
let toastTimer
function say(msg){
 let box=$('#v8-toast')
 if(!box){box=document.createElement('div');box.id='v8-toast';box.setAttribute('role','status');document.body.append(box)}
 ;(P.panel.open?P.panel:document.body).append(box)
 box.textContent=msg;box.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.hidden=true,3200)
}
const choices=()=>P.chosen().map(x=>x.key)
function snapshot(title){
 const keys=choices()
 if(!keys.length)return false
 const obj={title,at:Date.now(),keys,configs:structuredClone(configs)}
 const records=[obj,...saved].slice(0,40)
 if(!put('history',records))return false
 saved=records
 return true
}
function sync(){
 const old=Object.keys(configs).length
 for(const g of groups)if(configs[g]&&!match(configs[g]))delete configs[g]
 if(old!==Object.keys(configs).length){
  put('configs',configs)
  say(t('Состав изменён. Остаток рассчитан по базовым ценам.','Selection changed. Remaining services use base prices.'))
 }
 refresh();render()
}
function accept(config){
 if(!groups.includes(config.group)||!config.ids.length||config.ids.some(id=>!P.byKey.has(config.group+':'+id))||![config.rub,config.eur].every(Number.isFinite))throw Error('Incorrect service data')
 if(choices().length)snapshot(t('До изменения','Previous selection'))
 configs[config.group]=config
 put('configs',configs)
 S.replace(config.group,config.ids,'config')
 snapshot(config.title)
 P.open('project')
}
const active=()=>current().map(c=>`<a href="${editURL(c.group)}">${esc(c.title)} · ${total([c])} →</a>`).join('')
const panel=()=>`<div class="v8-mini">${active()}<div><a href="${desk}">${t('Сохранить вариант','Save version')} →</a><button data-pdf>↓ PDF</button><a href="${desk}#orders">${t('К заявке','Request')} →</a></div></div>`
const favbtn=key=>`<button data-fav="${key}"></button>`
const addbtn=s=>`<button class="rm-add" data-toggle="${s.key}" aria-pressed="${choices().includes(s.key)}" aria-label="${t('В проект','Select')} · ${s.title}">${choices().includes(s.key)?'✓':'+'}</button>`
function refresh(){
 all('[data-fav]').forEach(b=>{
  const k=b.dataset.fav,on=fav.includes(k),s=P.byKey.get(k)
  const row=b.closest('#rm-summary .rm-row')
  if(row&&current().some(c=>c.ids.some(id=>c.group+':'+id===k))){
   row.dataset.configured=''
   $('a span',row).dataset.caption=t('В расчёте конфигуратора','Included in plan')
   $('em',row)?.remove()
  }
  if(!s)return
  b.setAttribute('aria-pressed',String(on))
  b.setAttribute('aria-label',(on?t('Убрать из избранного','Unsave'):t('В избранное','Save'))+' · '+s.title)
  if(!$('svg',b))b.innerHTML=heart
 })
 all('[data-nfav]').forEach(el=>{el.textContent=fav.length||''})
 all('[data-ncart]').forEach(el=>{el.textContent=choices().length||''})
}
function art(p){
 const num=Object.keys(window.rivetPacks.packs).flatMap(k=>window.rivetPacks.packs[k]).findIndex(r=>r[0]===p.id)
 const colors=['#2472e3','#00a493','#8562d5','#d67037','#328ba8','#276bba','#7553d9','#ae577f']
 const color=colors[num%8]
 let cubes=''
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const h=7+((num+1)*(i+1)*7+(j+3)*(num+4)+i*j*5)%24
  cubes+=`<g transform="translate(${55+16*(i-j)} ${37+8*(i+j)-h})"><path fill="${color}" d="M0 0 15 7.5 0 15 -15 7.5Z M-15 7.5 0 15 15 7.5v${h}L0 ${15+h} -15 ${7.5+h}Z"/><path fill="#fff" opacity=".48" d="M0 0 15 7.5 0 15 -15 7.5Z"/><path fill="#081432" opacity=".3" d="M0 15 15 7.5v${h}L0 ${15+h}Z"/></g>`
 }
 return `<svg viewBox="0 0 110 94" class="v8-artpack" aria-hidden="true">${cubes}</svg>`
}
window.RM8={accept,orderSnapshot,text,price,panel,refresh,art,configured:g=>current().some(c=>c.group===g),edit:params.get('edit')==='1'?configs[params.get('area')||'mc']:null}
const item=s=>`<div class="rm-row"><a href="${s.href}"><span><small>${labels[s.group]}</small><b>${s.title}</b></span><strong>${total([s],true)}</strong></a>${favbtn(s.key)}${addbtn(s)}</div>`
function compare(){
 const select=(k,i)=>`<select data-cmp="${i}" aria-label="${t('Услуга','Service')} ${i+1}">${groups.map(g=>`<optgroup label="${labels[g]}">${P.items.filter(s=>s.group===g).map(s=>`<option value="${s.key}" ${k===s.key?'selected':''} ${pair[1-i]===s.key?'disabled':''}>${s.title}</option>`).join('')}</optgroup>`).join('')}</select>`
 const list=P.codes(pair)
 const cell=fn=>list.map(x=>'<div>'+fn(x)+'</div>').join('')
 const tips={
 'mc:design':t('Нужен фирменный стиль сервера, логотип, обложка или интерфейс.','A server identity, logo, cover or interface.'),
 'mc:textures':t('Нужно изменить вид игровых предметов и блоков через ресурспак.','Change item or block appearance with a resource pack.'),
 'mc:models':t('Нужна объёмная форма нового предмета или существа.','Create the shape of an item or creature in 3D.'),
 'mc:terrain':t('Нужны горы, биомы и рельеф, на которых потом появятся постройки.','Plan terrain and biomes before adding buildings.'),
 'mc:builds':t('Нужна построенная локация: лобби, спавн или арена.','Build a location such as a lobby, spawn or arena.'),
 'mc:performance':t('Сервер тормозит, падает TPS или слишком долго загружаются чанки.','The server lags, loses TPS or loads chunks slowly.'),
 'mc:infra':t('Нужны хостинг, прокси, базы данных и резервные копии.','Set up hosting, proxies, databases or backups.'),
 'mc:audit':t('Нужно проверить настройки доступа, права и сохранность игрового прогресса.','Review access, permissions and player data safeguards.'),
 'mc:qa':t('Нужно пройти игровые сценарии и найти ошибки до открытия сервера.','Play through game scenarios and catch bugs before launch.'),
 'mc:minigames':t('Нужен отдельный режим с правилами раунда, победой и наградами.','Create a game mode with rounds, win conditions and rewards.'),
 'mc:gamedesign':t('Нужно спланировать игровой цикл, развитие и баланс до написания кода.','Plan mechanics, progression and balance before development.'),
 'mc:video':t('Нужна анимация, трейлер или обзор обновления.','Produce an animation, trailer or update overview.'),
 'mc:marketing':t('Нужен план продвижения и материалы для привлечения игроков.','Plan outreach and attract players.'),
 'mc:web':t('Нужен сайт игрового проекта с новостями, личным кабинетом или магазином.','Build a game website with news, accounts or a store.'),
 'mc:forums':t('Игрокам нужно постоянное место для обсуждений и заявок.','Give players a persistent space for discussions and requests.'),
 'mc:bots':t('Нужны оповещения и команды для игрового сообщества в мессенджере.','Connect community notifications and commands to messaging apps.'),
 'mc:support':t('Сервер уже работает. Нужна помощь с обновлениями и сопровождением.','Maintain and update an existing server.'),
 'mc:mods':t('Меняем игровые правила или добавляем предметы. Для части модов потребуется установка на клиент.','Change game rules or add content. Some mods need client installation.'),
 'mc:plugins-custom':t('Серверная логика для Paper и Velocity. Игрок может зайти с обычным Java-клиентом.','Server logic for Paper and Velocity, accessible to vanilla Java clients.'),
 'mc:packs':t('Для запуска сервера целиком с нашими плагинами.','Launch a complete server with our own plugins.'),
 'mc:bedrock':t('Поведение и ресурсы для Bedrock Edition.','Behaviour and resources for Bedrock Edition.'),
 'mc:launchers':t('Для установки клиента и обновления сборки игроками.','Install and update the game client.')}
 return `<div class="v8-duo">${pair.map(select).join('')}${cell(s=>`<strong>${total([s])}</strong>`)}<b>${t('Когда подходит','Use case')}</b>${cell(s=>tips[s.key]||s[ru?'ru':'en']?.intro||s.scope)}<b>${t('Что входит в стартовую цену','Base scope')}</b>${cell(s=>s.scope)}${cell(s=>`<a href="${s.href}">${t('Детали','Details')} →</a> ${addbtn(s)}`)}</div>`
}
function render(){
 if(!dash)return
 const chosen=P.chosen(),left=unpriced()
 const keep=$('#v8-title')?.value||''
 const has=chosen.length>0,ready=current().length>0
 dash.innerHTML=`
 <div class="v8-head"><small>RivetMint / ${t('Личный кабинет','Workspace')}</small><h1>${t('Мои проекты','My projects')}</h1>
 <nav>${[['estimate',t('Смета','Estimate')],['history',t('История','History')],['saved',t('Избранное','Saved')],['compare',t('Сравнение','Compare')],['orders',t('Заявки и поддержка','Orders & support')]].map(([k,v])=>`<a href="#${k}">${v} ↓</a>`).join('')}</nav></div>
 ${S.all().some(k=>!P.byKey.has(k))?`<a href="${url('catalog')}#project" class="rm-outline">${t('Полный состав и расчёт новых услуг — в каталоге','See full scope and pricing for new services in the catalog')} →</a>`:''}
 <div id="estimate" class="v8-est">
 <div><h2>${has?t('Состав проекта','Project scope'):t('Что будем делать?','What are we building?')}</h2>
 ${!has?`<p>${t('Выберите задачу в конфигураторе или добавьте услуги вручную. Здесь появится общая смета.','Choose a task in the planner or add services manually to build your estimate.')}</p>`:''}
 ${current().map(c=>`<details class="v8-spec"><summary>${esc(c.title)} · ${total([c])}</summary><p>${esc(c.brief)}</p><a href="${editURL(c.group)}">${t('Изменить','Edit')} →</a></details>`).join('')}
 ${left.map(item).join('')}
 <div class="rm-actions"><a class="rm-outline" href="${cfg}">${t('Конфигуратор','Planner')} →</a><button data-panel="search">+ ${t('Услуги','Services')}</button>${has?`<button data-panel="project">${t('Управлять','Manage')}</button>`:''}</div></div>
 <aside><b>${t('Предварительно','Estimate')}</b><strong>${has?price():t('Нет услуг','No services')}</strong>
 <ol>${[t('Услуги','Services'),t('Параметры','Options'),t('Заявка','Request')].map((s,i)=>`<li class="${i===0?has?'done':'':i===1&&ready?'done':''}">${s}</li>`).join('')}</ol>
 ${has?`<form id="v8-save"><input id="v8-title" maxlength="70" value="${esc(keep)}" placeholder="${t('Название варианта','Version name')}" aria-label="${t('Название варианта','Version name')}"><button class="rm-primary">${t('Сохранить','Save')}</button></form>
 <div class="v8-links"><button data-pdf>↓ PDF</button><a href="#orders">${t('К заявке','Request')} →</a></div>`:`<a class="rm-primary" href="${cfg}">${t('Начать','Start a plan')} →</a>`}
 </aside></div>
 <div id="history" class="v8-block"><h2>${t('История','History')}</h2><p>${t('До 40 вариантов на этом устройстве. Восстановление заменит текущий состав, предыдущий вариант останется в истории.','Up to 40 versions on this device. Restoring replaces the selection and saves the previous one.')}</p>
 ${saved.map((r,i)=>`<div class="v8-history"><span><b>${esc(r.title)}</b><small>${new Date(r.at).toLocaleString(ru?'ru-RU':'en-GB')} · ${P.codes(r.keys).map(s=>s.title).join(', ')}</small></span><button data-load="${i}">${t('Открыть','Restore')} →</button><button data-delete="${i}" aria-label="${t('Удалить','Delete')} · ${esc(r.title)}">×</button></div>`).join('')}</div>
 <div id="saved" class="v8-block"><h2>${t('Избранное','Saved services')}</h2>${fav.length?P.codes(fav).map(item).join('')+(P.codes(fav).length<fav.length?`<a class="rm-outline" href="${url('catalog')}?saved=1&list=1">${t('Все избранные услуги и пакеты','All saved services and packages')} →</a>`:''):`<p>${t('Отмечайте сердцем услуги, которые хотите изучить позже.','Use the heart to save services for later.')}</p><button class="rm-outline" data-panel="search">${t('Открыть поиск','Browse services')} →</button>`}</div>
 <div id="compare" class="v8-block"><h2>${t('Сравнить услуги','Compare services')}</h2>${compare()}</div>`
 $('#v8-save')?.addEventListener('submit',e=>{e.preventDefault()
  if(snapshot($('#v8-title').value.trim()||t('Вариант ','Version ')+(saved.length+1))){$('#v8-title').value='';render();say(t('Сохранено в истории','Saved to history'))}
 })
 refresh()
}
document.addEventListener('change',e=>{
 if(e.target.matches('[data-cmp]')){
  pair[+e.target.dataset.cmp]=e.target.value;put('pair',pair);render();$('[data-cmp="'+e.target.dataset.cmp+'"]').focus({preventScroll:true})
 }
})
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,a');if(!b)return
 const d=b.dataset
 if(d.fav){
  const k=d.fav
  fav=fav.includes(k)?fav.filter(x=>x!==k):[...fav,k]
  if(put('saved',fav))say(fav.includes(k)?t('В избранном · Личный кабинет','Saved in workspace'):t('Удалено из избранного','Removed from saved'))
  refresh();render()
 }
 if('load' in d){
  const r=saved[d.load];if(!r)return
  if(choices().length)snapshot(t('До восстановления','Previous selection'))
  configs=structuredClone(r.configs);put('configs',configs);S.save(r.keys,'restore')
  location.hash='estimate';say(t('Вариант восстановлен','Version restored'))
 }
 if('delete' in d){
  b.textContent=t('Удалить?','Delete?');b.dataset.erase=d.delete;delete d.delete
 }else if('erase' in d){
  saved.splice(+d.erase,1);put('history',saved);render()
 }
 if('pdf' in d){
  b.disabled=true
  try{
   if(!window.rmDownload){await new Promise((ok,no)=>{const s=document.createElement('script');s.src='v8/pdf.js?v=80';s.onload=ok;s.onerror=no;document.head.append(s)})}
   await window.rmDownload(text(),price(),ru)
  }catch{say(t('PDF недоступен. Сохраните смету в TXT.','PDF unavailable. Save as TXT instead.'))}
  finally{b.disabled=false}
 }
})
addEventListener('rmchange',sync)
addEventListener('storage',e=>{
 if(!e.key?.startsWith('rm8.'))return
 saved=get('history',[]);fav=get('saved',[]);configs=get('configs',{});refresh();render()
})
const dock=document.createElement('nav')
dock.className='v8-dock';dock.setAttribute('aria-label',t('Быстрый доступ','Quick links'))
dock.innerHTML=[
 [home,'M3 11 12 3 21 11V21H14V14H10V21H3Z',t('Главная','Home')],
 ['explore','M3 3H10V10H3Z M14 3H21V10H14Z M3 14H10V21H3Z M14 14H21V21H14Z',t('Услуги','Services')],
 [cfg,'M3 7H8M12 7H21M3 17H13M17 17H21M8 5H12V9H8ZM13 15H17V19H13Z',t('Собрать','Plan')],
 [url('shop'),'M3 10V7L5 3H19L21 7V10Q18 14 15 10Q12 14 9 10Q6 14 3 10M5 13V21H19V13M10 21V16H14V21',t('Магазин','Shop')],
 [desk,'M5 7H19L21 21H3Z M9 9V6A3 3 0 0 1 15 6V9',t('Проекты','Projects'),'data-ncart']
].map(([u,path,label,badge])=>{
 const inner=(path?svg(path):heart)+label+(badge?'<b '+badge+'></b>':'')
 return u==='explore'?'<button data-panel="explore">'+inner+'</button>':'<a href="'+u+'">'+inner+'</a>'
}).join('')
document.body.append(dock)
function route(){
 const current=location.pathname.split('/').pop()||home
 all('.v8-dock a,.rm-links a').forEach(a=>a.toggleAttribute('data-current',a.getAttribute('href')===current+(current===desk&&location.hash==='#saved'?'#saved':'')))
}
addEventListener('hashchange',route)
addEventListener('load',route,{once:true})
all('#cards .card button.rm-add,#b-catalog button[data-add]').forEach(b=>b.insertAdjacentHTML('beforebegin',favbtn(b.dataset.toggle||'biz:'+b.dataset.add)))
if($('#rm-packs')){
 all('#rm-packs article').forEach((a,i)=>{
  const x=window.rivetPacks.packs
  const p=[...x.mc,...x.biz].find(p=>p[0]===$('[data-compare]',a).dataset.compare)
  if(p)$('div',a).insertAdjacentHTML('afterbegin',art({id:p[0]}))
 })
}
render();refresh();route()
if(dash){
 const cmp=$('#compare')
 if(cmp)cmp.setAttribute('aria-label',t('Сравнить услуги','Compare services'))
}
if($('#home.hero')){
 const process=$('#approach')
 process?.insertAdjacentHTML('beforebegin','<div class="v8-studio-link"><a href="'+url('team')+'">'+t('Команда и условия работы','Team and terms')+' →</a></div>')
}
if(P.view==='project'){P.summary();P.refresh()}
if($('.v8-art')){
 const canvas=$('.v8-art canvas'),artbox=canvas.parentElement,ctx=canvas.getContext('2d')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 canvas.width=canvas.height=720
 ctx.scale(1.6,1.6)
 let visible=false,raf=0,light=.36,last=-100
 function draw(ms){
  raf=requestAnimationFrame(draw)
  if(ms-last<32)return
  last=ms;ctx.clearRect(0,0,450,450)
  for(let i=0;i<42;i++){
   const h=(i*17.27+ms*.076)%179
   const x=(h<46?329:347)+Math.sin(i*17)*5
   ctx.fillStyle='rgba(215,253,255,'+(.35+.29*Math.sin(ms*.003+i))+')'
   ctx.fillRect(x,126+h+(h>=46?9:0),.9,3+i%9)
  }
  for(let i=0;i<19;i++){
   const a=(ms*.0014+i*.162)%1
   ctx.fillStyle='rgba(243,252,255,'+(.95-a*.95)+')'
   ctx.beginPath();ctx.arc(350+Math.cos(i*13.4)*a*18,347-48*a*(1-a),.9+i%3*.45,0,Math.PI*2);ctx.fill()
  }
  for(let i=0;i<3;i++){
   const x=(ms*.004+i*127)%405
   const y=30+12*Math.sin(i*6.9)
   ctx.fillStyle='#cee7fa66'
   for(let j=0;j<4;j++)ctx.fillRect(x+j*7,y-(j%3)*3,9,5)
  }
  const g=ctx.createRadialGradient(light*450,148,1,light*450,148,90)
  g.addColorStop(0,'#fff9');g.addColorStop(1,'#cff2ff00')
  ctx.fillStyle=g;ctx.fillRect(50,87,231,51)
 }
 const schedule=()=>{cancelAnimationFrame(raf);if(visible&&!reduce.matches&&!document.hidden)raf=requestAnimationFrame(draw);else ctx.clearRect(0,0,450,450)}
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(canvas)
 document.addEventListener('visibilitychange',schedule);reduce.addEventListener('change',schedule)
 artbox.addEventListener('pointermove',e=>{const r=artbox.getBoundingClientRect();light=(e.clientX-r.left)/r.width})
}
})()
