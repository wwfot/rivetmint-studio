'use strict'
const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
let lang=params.get('lang')==='en'?'en':'ru',tab='start',busy=false,cache={},sequence=0
const icons={
 right:'M9 5l7 7-7 7',out:'M6 18 18 6M6 6h12v12',arrow:'M3 12h18m-7-7 7 7-7 7',
 grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
 box:'M12 2 2 7v10l10 5 10-5V7zM2 7l10 5 10-5m-10 5v10M7 4.5l10 5',
 file:'M6 3H4v18h16V3h-3M8 3h8v4H8zM8 12h8M8 16h6',
 talk:'M3 4h18v13H9l-6 4zM7 9h10m-10 4h5',
 plus:'M4 12h16M12 4v16'
}
const t=(ru,en)=>lang==='en'?en:ru
const path=(name,anchor='')=>'https://rivetmint.ru/'+name+(lang==='ru'?'':'-en')+'.html'+anchor
const art=name=>'covers/'+name+'-'+lang+'.jpg'
function node(tag,cls='',text=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;return e
}
function icon(name){
 const e=document.createElementNS('http://www.w3.org/2000/svg','svg')
 e.setAttribute('viewBox','0 0 24 24');e.setAttribute('aria-hidden','true')
 const p=document.createElementNS(e.namespaceURI,'path')
 p.setAttribute('d',icons[name]);e.append(p);return e
}
const main=$('body'),input=$('query')
function line(parent,label,target,description='',symbol='',primary=false){
 const internal=!target.startsWith('https://')
 const e=node(internal?'button':'a',primary?'action':'line')
 if(internal)e.onclick=()=>go(target)
 else e.href=target
 if(symbol&&icons[symbol])e.append(icon(symbol))
 else if(symbol){
  const pic=node('div','thumb'),img=new Image()
  img.src=art(symbol);img.alt='';pic.append(img);e.append(pic)
 }
 const s=node('span','',label)
 if(description)s.append(node('small','',description))
 e.append(s,icon(primary?'arrow':internal?'right':'out'));parent.append(e)
}
function list(){const e=node('div','list');main.append(e);return e}
function faq(rows){
 const l=list()
 for(const [title,copy] of rows){
  const el=node('details');el.append(node('summary','',title),node('p','',copy));l.append(el)
 }
}
function results(q){
 const id=++sequence
 main.replaceChildren()
 const all=path('catalog')
 if(!cache[lang]){
  main.append(node('p','',t('Ищем в каталоге…','Searching…')))
  if(busy)return
  busy=true
  const script=node('script'),key=lang
  script.src='../catalog/'+key+'.js'
  script.onload=()=>{
   busy=false
   if(!Array.isArray(window.offerings)){script.onerror();return}
   cache[key]=window.offerings.filter(r=>r.publicationStatus==='published'&&r.orderable&&['available','on_request'].includes(r.availability))
   if(input.value.trim())results(input.value)
  }
  script.onerror=()=>{
   busy=false
   if(input.value.trim()){
    main.replaceChildren(node('p','',t('Не удалось загрузить цены. Откройте полный каталог.','Could not load prices. Open the full catalogue.')))
    line(main,t('Открыть каталог','Open catalogue'),path('catalog'),'','',true)
   }
  }
  document.head.append(script);return
 }
 const norm=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]+/g,' ').trim()
 const terms=norm(q).split(' ').filter(Boolean)
 const rank=[
  [/^(плагины?|плагин|plugins?|paper|java|minecraft|майнкрафт)$/,['mc:plugins-custom','mc:mods']],
  [/^(сайты?|web|website|site)$/,['biz:web','biz:landing','biz:shop','biz:apps']],
  [/^(боты?|bots?)$/,['biz:bot','auto:discord','auto:funpay','auto:playerok']],
  [/^(роблокс|roblox)$/,['roblox:place','roblox:ui','kit:roblox-launch']],
  [/^(лого|логотип|logo)$/,['biz:brand']]
 ].find(([re])=>re.test(norm(q)))?.[1]||[]
 const match=cache[lang].map(r=>{
  if(rank.includes(r.id))return [r,300-rank.indexOf(r.id)]
  const name=norm(r.name),keys=norm([r.keys,r.tags.join(' '),r.part,r.technologies.join(' '),r.text].join(' '))
  const points=terms.map(w=>name.startsWith(w)?15:name.split(' ').some(x=>x.startsWith(w))?10:keys.split(' ').some(x=>x.startsWith(w))?1:0)
  return [r,points.length&&points.every(Boolean)?points.reduce((x,y)=>x+y):0]
 }).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])
 if(id!==sequence)return
 if(!match.length){
  main.append(node('p','',t('Совпадений нет. Попробуйте «Paper», «логотип» или «бот».','No matches. Try “Paper”, “logo” or “bot”.')))
  line(main,t('Посмотреть услуги','View services'),all,'','',true);return
 }
 const header=node('div','meta',t('Найдено','Matches')+' · '+match.length)
 header.setAttribute('aria-live','polite');main.append(header)
 const box=list()
 let offset=0
 function more(){
  for(const [r] of match.slice(offset,offset+8)){
   const value=lang==='ru'?r.rub:r.eur
   const price=value==null?t('По запросу','On request'):(r.priceType==='from'?t('от ','from '):'')+new Intl.NumberFormat(lang==='ru'?'ru-RU':'en-IE',{style:'currency',currency:lang==='ru'?'RUB':'EUR',maximumFractionDigits:0}).format(value)
   line(box,r.name,path('service-'+r.slug),price+' · '+r.billingUnit)
  }
  offset+=8
  if(offset<match.length){
   const b=node('button','action',t('Показать ещё','Show more'));b.append(icon('plus'));main.append(b)
   b.onclick=()=>{b.remove();const n=box.children.length;more();box.children[n].focus({preventScroll:true})}
  }
 }
 more()
}
function draw(){
 const name={
 start:t('Что создаём?','What are we building?'),catalog:t('Направления','Services'),
 shop:t('Скупщик для Minecraft','Minecraft resource buyer'),project:t('С чего начать','Plan a project'),
 support:t('Чем помочь?','How can we help?'),find:t('Что ищем?','What are you looking for?')}[tab]
 document.documentElement.lang=lang
 document.title='RivetMint · '+name
 $('page').textContent=name
 $('back').hidden=tab==='start';$('back').lastElementChild.textContent=t('Назад','Back')
 $('user').lastElementChild.textContent=t('Кабинет','Account')
 $('user').href=path('desk','#account')
 $('lang').textContent=lang==='ru'?'EN':'RU'
 $('lang').setAttribute('aria-label',t('Switch to English','Переключить на русский'))
 $('hero').src=art(tab);$('hero').alt=tab==='start'?'RivetMint Studio':name
 $('find').hidden=!['start','catalog','find'].includes(tab)
 input.placeholder=t('Поиск услуг и цен','Search services and prices')
 input.setAttribute('aria-label',input.placeholder)
 $('foot').href=lang==='ru'?'https://rivetmint.ru/':'https://rivetmint.ru/en.html'
 main.replaceChildren()
 if(input.value.trim()&&!$('find').hidden){results(input.value);return}
 const project=t('Собрать проект','Plan a project'),catalog=t('Каталог услуг','Services'),support=t('Заявки и поддержка','Requests & support')
 if(tab==='start'){
  line(main,project,'project','','',true)
  const l=list()
  line(l,catalog,'catalog',t('Направления и пакеты','Categories and packages'),'catalog')
  line(l,t('Магазин','Shop'),'shop','Minecraft · MintSupply','shop')
  line(l,support,'support',t('Статус и переписка','Status and messages'),'support')
 }else if(tab==='catalog'||tab==='find'){
  const l=list()
  for(const [group,sub] of [['Games','Minecraft, Roblox, '+t('другие игры','other games')],['Digital',t('Сайты, приложения и ПО','Web, mobile and software')],['Creative',t('Дизайн, видео, 3D и звук','Design, video, 3D and sound')],['Intelligence',t('ИИ, автоматизация и боты','AI, automation and bots')],['Engineering',t('Инфраструктура и защита','Infrastructure and security')],['Growth',t('Маркетинг и стратегия','Marketing and strategy')]])line(l,group,path('catalog','?division='+group),sub)
  line(main,t('Готовые пакеты','Service packages'),path('catalog','#packs'),'','',true)
 }else if(tab==='project'){
  main.append(node('p','',t('Выберите услуги, опишите задачу и добавьте примеры. Перед отправкой можно проверить смету и изменить состав работ.','Pick services, describe the task and add references. Review the estimate and adjust the scope before submitting.')))
  line(main,t('Открыть конструктор','Open project builder'),path('catalog','?build=1'),'','',true)
  const l=list();line(l,catalog,'catalog','','grid');line(l,t('Мои заявки','My requests'),path('desk','#orders'),'','file')
 }else if(tab==='shop'){
  main.append(node('p','',t('Настройте меню, цены и смену ассортимента для своего сервера.','Customize the buyer menu, prices and item rotation on your server.')))
  const l=list();line(l,'MintSupply',path('supply'),'','box');line(l,'MintSupply Pro',path('supply-pro'),'','box')
  line(main,t('В магазин','Open shop'),path('shop'),'','',true)
  line(list(),t('Мои покупки','My purchases'),path('desk','#purchases'),'','file')
 }else{
  line(main,t('Открыть заявки','View requests'),path('desk','#orders'),'','',true)
  faq([[t('Где посмотреть статус?','Where is my status?'),t('В кабинете выберите «Заявки». Если отправляли без аккаунта, используйте ключ заявки на сайте.','Open Requests in your account. For guest requests, use the request key on the website.')],[t('Как отправить файл?','How do I attach a file?'),t('Откройте переписку по проекту и прикрепите файл. Не отправляйте пароли и токены.','Open the project conversation to attach files. Never send passwords or tokens.')],[t('Где найти плагин?','Where is my plugin?'),t('Войдите в кабинет и выберите «Покупки».','Sign into your account and open Purchases.')]])
  line(list(),t('Мои покупки','My purchases'),path('desk','#purchases'),'','file')
 }
}
function go(next,save=true){
 tab=next;input.value=''
 if(save)history.pushState({tab,nested:true},'',location.pathname+'?lang='+lang+'&tab='+tab)
 draw();window.scrollTo(0,0);$('page').focus({preventScroll:true})
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)main.animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:195})
}
$('lang').onclick=()=>{lang=lang==='ru'?'en':'ru';draw();history.replaceState({...history.state,tab},'',location.pathname+'?lang='+lang+'&tab='+tab)}
$('back').onclick=()=>{
 if(history.state?.nested)return history.back()
 go('start',false);history.replaceState({tab},'',location.pathname+'?lang='+lang+'&tab='+tab)
}
input.oninput=()=>input.value.trim()?results(input.value):draw()
input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
window.onpopstate=e=>go(e.state?.tab||'start',false)
tab=['find','catalog','shop','support','project'].includes(params.get('tab'))?params.get('tab'):'start'
history.replaceState({tab},'',location.pathname+'?lang='+lang+'&tab='+tab)
draw()
