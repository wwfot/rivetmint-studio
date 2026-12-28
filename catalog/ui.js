/* Catalog 2.0. One routing owner (shores/main), one canonical project store. */
(()=>{
'use strict'
if(!window.RMIndex || !Array.isArray(window.offerings))return
const ru=document.documentElement.lang==='ru'
const t=(a,b)=>ru?a:b, tail=t('.html','-en.html')
const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';')
const {categories,audiences}=window.RMIndex
const cat=id=>categories.find(c=>c.id===id)
const divisions=[...new Set(categories.map(c=>c.division))]
const rows=window.offerings,byID=new Map(rows.map(x=>[x.id,x]))
const norm=v=>v.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9+#]+/g,' ').trim()
const unique=list=>[...new Set(list)]
const searchIndex=new Map()
for(const x of rows){
 x.included??=[x.unit];x.deliverables??=[x.unit]
 Object.assign(x,{title:x.name,description:x.text,shortDescription:x.text,seoTitle:x.name+' — RivetMint',seoDescription:x.text,
   price:x[ru?'rub':'eur'],currency:t('RUB','EUR'),image:'shores/bank.webp',icon:'assets/icon.svg'})
 searchIndex.set(x,[norm(x.name),norm(x.tags.join(' ')),norm([x.text,x.part,x.keys,x.subcategory,x.division,
  cat(x.category).title,...x.technologies,...x.included,...x.deliverables].join(' '))])
}
const label={service:t('Услуги','Services'),kit:t('Пакеты','Packages'),fav:t('Избранное','Saved'),
 reset:t('Сбросить','Reset'),compare:t('Сравнить','Compare'),soon:t('Скоро','Coming soon'),
 all:t('Все','All'),ask:t('По запросу','On request'),wizard:t('Собрать проект','Plan a project'),
 filters:t('Фильтры','Filters'),catalog:t('Каталог услуг','Service catalog'),results:t('Найдено','Results'),
 unit:t('Объём работ','Scope'),options:t('Дополнительно','Options')}
const priceNames={from:t('Цена от','Starting at'),fixed:t('Фиксированная','Fixed'),hourly:t('Почасовая','Hourly'),
 unit:t('За единицу','Per unit'),monthly:t('Ежемесячная','Monthly'),individual:label.ask}
let host,route,api,state,pair=[],expanded=false
const $=s=>host.querySelector(s)
const getMoney=()=>{
 if(api)return api.currency()
 try{const c=localStorage.getItem('rm.money');if(c==='rub'||c==='eur')return c}catch{}
 return t('rub','eur')
}
function price(x){
 if(!x.orderable)return x.availability==='coming_soon'?label.soon:t('Недоступно','Unavailable')
 const c=getMoney()
 if(x[c]==null)return label.ask
 return (x.priceType==='from'?t('от ','from '):'')+new Intl.NumberFormat(t('ru-RU','en-IE'),
   {style:'currency',currency:c.toUpperCase(),maximumFractionDigits:0}).format(x[c])
}
function loadFav(){
 try{
  const a=JSON.parse(localStorage.getItem('rm8.saved')||'[]')
  if(Array.isArray(a))return new Set(a.filter(id=>typeof id==='string'))
 }catch{}
 return new Set()
}
let favorites=loadFav()
function star(x){
 return `<button type="button" class="cHeart" data-star="${x.id}" aria-pressed="${favorites.has(x.id)}" aria-label="${label.fav} · ${esc(x.name)}"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12C-2 5 7 -1 12 6 17 -1 26 5 21 12Z"/></svg></button>`
}
const img=n=>`<i class="art" style="--sprite:${n%3*50}% ${Math.floor(n/3)*100}%" aria-hidden="true"></i>`
function actions(x){
 const on=window.shoreProject.includes(x.id)
 return x.orderable?`<button class="${on?'bordered':'key'}" data-choose="${x.id}" aria-pressed="${on}">${on?t('Убрать','Remove'):t('В проект','Add')} ${api.ico(on?'x':'plus')}</button>`:''
}
const selected=(key,v)=>state[key]===v?' selected':''
const options=list=>list.map(v=>[v,v])
function select(k,text,list,first=label.all){
 return `<label>${text}<select data-filter="${k}">${first?`<option value="">${first}</option>`:''}${list.map(([v,name])=>`<option value="${esc(v)}"${selected(k,v)}>${esc(name)}</option>`).join('')}</select></label>`
}
const criteria=['division','category','sub','audience','tech','min','max','type','ready']
function filters(){
 const subset=categories.filter(c=>!state.division||c.division===state.division)
 const fits=f=>(!state.category||state.category===f.category)&&subset.some(c=>c.id===f.category)
 const pool=rows.filter(x=>(state.saved||x.pack===(route==='packs'))&&x.facets.some(fits))
 const subs=new Map(pool.flatMap(x=>x.facets.filter(fits).map(f=>[f.code,state.category?f.sub:cat(f.category).title+' · '+f.sub])))
 const technologies=unique(pool.flatMap(x=>x.technologies)).sort((a,b)=>a.localeCompare(b))
 const count=criteria.filter(k=>state[k]).length
 const cost=(k,name)=>`<label>${name}<input type="number" min="0" max="1000000000" inputmode="numeric" data-filter="${k}" value="${esc(state[k])}"></label>`
 return `<details class="cFilters" ${expanded?'open':''}><summary>${label.filters} <b data-count>${count?" · "+count:""}</b> <span>+</span></summary>
 <div class="cField">${select('division',t('Направление','Division'),options(divisions))}
 ${select('category',t('Категория','Category'),subset.map(c=>[c.id,c.title]))}
 ${select('sub',t('Раздел','Subcategory'),[...subs])}
 ${select('audience',t('Для кого','Customer'),Object.entries(audiences))}
 ${select('tech',t('Технология','Technology'),options(technologies))}
 ${select('type',t('Расчёт','Pricing'),Object.entries(priceNames).filter(([k])=>pool.some(x=>x.priceType===k&&x.orderable)))}
 ${cost('min',t('Цена от','Min price')+' · '+getMoney().toUpperCase())}${cost('max',t('Цена до','Max price')+' · '+getMoney().toUpperCase())}
 ${pool.some(x=>!x.orderable)||state.ready?select('ready',t('Доступность','Availability'),[['now',t('Можно заказать','Available')],['later',label.soon]]):''}
 <button class="bordered" data-reset>${label.reset}</button>
 <button class="key" data-apply></button></div></details>`
}
function landing(){
 return `<div class="cChapters">${divisions.map(d=>{
  const list=categories.filter(c=>c.division===d)
  return `<div class="cLine" data-sprite="${list[0].sprite}"><button data-div="${d}">${d} ${api.ico()}</button>
   <div>${list.map(c=>`<a class="category" href="catalog${tail}#${c.id}" data-sprite="${c.sprite}" data-go="${c.id}">${c.title}</a>`).join('')}</div></div>`
 }).join('')}</div>`
}
// A division URL without a list or filters opens its own choice screen.
function divisionURL(division,filters={}){
 return 'catalog'+tail+'?'+new URLSearchParams({division,...filters})
}
function branches(division){
 const group=categories.filter(c=>c.division===division)
 const pool=rows.filter(x=>!x.pack&&x.facets.some(f=>cat(f.category).division===division))
 const hints={
  mc:t('Java, Bedrock, плагины и серверы','Java, Bedrock, plugins and servers'),
  roblox:t('Плейсы, Luau, одежда и UGC','Experiences, Luau, clothing and UGC'),
  games:t('Unity, Unreal Engine и Godot','Unity, Unreal Engine and Godot'),
  web:t('От лендинга до интернет-магазина','Landing pages, online stores and SaaS'),
  mobile:t('iOS, Android и Mini Apps','iOS, Android and Mini Apps'),
  software:t('CRM, учёт и внутренние инструменты','CRM, inventory and internal tools'),
  design:t('Айдентика, интерфейсы и графика','Brand identity, interfaces and graphics'),
  media:t('Модели, анимация и монтаж','Models, animation and editing'),
  ai:t('Ассистенты, агенты и базы знаний','Assistants, agents and knowledge bases'),
  auto:t('Боты, парсеры и интеграции','Bots, parsers and integrations')
 }
 const links=group.length===1?[...new Map(pool.flatMap(x=>x.facets.filter(f=>f.category===group[0].id)
  .map(f=>[f.code,{category:f.category,sub:f.code,name:f.sub}]))).values()]:
  group.map(c=>({category:c.id,name:c.id==='games'?t('Другие игры','Other games'):c.title}))
 const sections={Infrastructure:t('Серверы и инфраструктура','Servers & infrastructure'),Security:t('Защита','Security')}
 const prompt=division==='Games'?t('Выберите платформу','Choose a platform'):t('Выберите раздел','Choose a category')
 return `<nav class="cBranches" aria-label="${prompt}">
  <h2>${prompt}</h2>
  ${links.map(({category,sub,name})=>{
   const items=pool.filter(x=>x.facets.some(f=>f.category===category&&(!sub||sub===f.code)))
   const filters={category,list:'1'}
   if(sub)filters.sub=sub
   const c=cat(category)
   const hint=hints[category]||items.slice(0,2).map(x=>x.name).join(' · ')
   return `<a data-branch href="${esc(divisionURL(division,filters))}" data-sprite="${c.sprite}">
    ${division==='Games'?img(c.sprite):''}
    <span><strong>${esc(sections[name]||name)}</strong><small>${esc(hint)}</small></span>
    ${api.ico()}</a>`
  }).join('')}
  <a data-branch class="cBrowse" href="${esc(divisionURL(division,{list:'1'}))}">${t('Все услуги','All services')} · ${pool.length} ${api.ico()}</a>
 </nav>`
}
function draw(){
 const packs=route==='packs'
 const division=!state.saved&&!packs&&route!=='biz'&&(state.division||cat(state.category)?.division)
 const picker=division&&Object.entries(state).every(([k,v])=>k==='division'||!v)
 const home=route==='catalog'&&!Object.values(state).some(Boolean)
 const title=state.saved?label.fav:packs?t('Пакеты услуг','Service packages'):route==='biz'?t('Для бизнеса','Business'):cat(state.category)?.title||division||label.catalog
 const n=cat(state.category)?.sprite??(packs?5:categories.find(c=>c.division===state.division)?.sprite??0)
 const back=division&&!picker?`<a data-branch href="${esc(divisionURL(division))}">← ${esc(division)}</a>`:
  `<a data-go="catalog" href="catalog${tail}">← ${label.catalog}</a>`
 host.innerHTML=`<section class="c25 ${home?'cHome':picker?'cPicker':''}">
 <div class="cRail">${home?'':back}
 <h1 tabindex="-1">${esc(title)}</h1>
 ${picker?'':`<button class="key" type="button" data-wizard data-area="${esc(state.category)}">${label.wizard} ${api.ico()}</button>`}
 ${home||picker?img(picker&&division==='Games'?2:n):''}</div>
 <div class="cBody">${api.search(state.q||'',picker?t('Поиск в ','Search ')+division:t('Услуга или технология','Service or technology'))}
 ${picker?branches(division):`<div class="cTools"><button data-all aria-pressed="${!home&&!packs&&!state.saved}">${label.service}</button>
 <a href="catalog${tail}#packs" data-go="packs" ${packs?'aria-current="page"':''}>${label.kit}</a>
 <button data-saved aria-pressed="${!!state.saved}">${label.fav}<span>${favoriteCount()}</span></button>
 ${home?`<button data-openfilters>${label.filters}</button>`:''}</div>
 <div id="options">${home?landing():''}</div>`}</div>
 ${home||picker?'':`<div class="cSide"><div class="cMeta">${api.curr()}<button data-reset>${label.reset} ↺</button></div>${filters()}</div>`}
 </section>`
 if(!home&&!picker)results()
 const input=$('#sq')
 input.oninput=()=>{
  state.q=input.value.slice(0,120)
  state.list='1';state.page=''
  save(!!picker)
  if(home||picker){draw();$('#sq').focus({preventScroll:true})}
  else {results();$('.clear').hidden=!input.value}
 }
 input.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();input.value='';input.oninput()}
  if(e.key==='Enter'){e.preventDefault();$('#options [data-item]')?.click()}
 }
 const drawer=$('.cFilters')
 if(drawer)drawer.ontoggle=()=>{expanded=drawer.open}
}
function favoriteCount(){
 return rows.filter(x=>favorites.has(x.id)).length||''
}
function match(x,tokens){
 if(!state.saved&&!(tokens.length&&route==='catalog'&&!state.category&&!state.division)&&x.pack!==(route==='packs'))return -1
 if(state.saved&&!favorites.has(x.id))return -1
 if(route==='biz'&&x.cat!=='biz')return -1
 if(!(route==='auto'&&x.cat==='auto'&&!state.sub)&&!x.facets.some(f=>(!state.division||state.division===cat(f.category).division)&&
   (!state.category||state.category===f.category)&&(!state.sub||state.sub===f.code)))return -1
 if(state.audience&&!x.targetAudience.includes(state.audience)||state.tech&&!x.technologies.includes(state.tech))return -1
 if(state.ready&&(state.ready==='now'?!x.orderable:x.availability!=='coming_soon'))return -1
 const cost=x[getMoney()]
 if(state.type&&(x.priceType!==state.type||!x.orderable))return -1
 if((state.min||state.max)&&(cost==null||cost<Number(state.min||0)||state.max&&cost>Number(state.max)))return -1
 let score=x.orderable?2:0
 const fields=searchIndex.get(x)
 for(const token of tokens){
  const pos=fields.findIndex(s=>s.includes(token)||token.length>=6&&s.includes(token.slice(0,-1)))
  if(pos===-1)return -1
  score+=[24,16,6][pos]
 }
 return score
}
function row(x){
 const scope=x.pack?x.included.join(' · '):x.included[0]!==x.text?x.included[0]:x.technologies.slice(0,4).join(' · ')
 return `<article class="cRow"><div class="cMeta"><span>${cat(x.category).title} / ${esc(x.subcategory)}</span>${star(x)}</div>
 <h2><button data-item="${x.id}">${esc(x.name)}</button></h2>
 <p>${esc(x.text)}</p>${scope?`<small>${esc(scope)}</small>`:''}
 <div class="cMoney"><strong>${price(x)}</strong> ${x.orderable?' / '+esc(x.billingUnit):''}${x.availability==='on_request'&&x.priceType!=='individual'?' · '+label.ask:''}</div>
 <div class="cActions"><button data-item="${x.id}">${t('Подробнее','Details')} ${api.ico()}</button>
 ${x.orderable?`<button data-pair="${x.id}" aria-pressed="${pair.includes(x.id)}">${pair.includes(x.id)?t('В сравнении','Comparing'):label.compare}</button>`:''}
 ${actions(x)}</div></article>`
}
function results(){
 const tokens=norm(state.q||'').split(' ').filter(k=>k&&!['для','на','нужен','хочу','for','a','an','i','need','to'].includes(k))
 const c=getMoney()
 const list=rows.map(x=>({x,n:match(x,tokens)})).filter(a=>a.n>=0).sort((a,b)=>{
  if(state.sort==='low'||state.sort==='high'){
   if((a.x[c]==null)!==(b.x[c]==null))return a.x[c]==null?1:-1
   return (a.x[c]-b.x[c])*(state.sort==='low'?1:-1)
  }
  return b.n-a.n||Number(b.x.featured)-Number(a.x.featured)
 })
 const max=10*(Number(state.page)||1)
 const count=criteria.filter(k=>state[k]).length
 $('[data-count]').textContent=count?' · '+count:''
 $('[data-apply]').textContent=t('Показать','Show results')+' · '+list.length
 const comparison=!pair.length&&((route==='packs')||state.compare)
 const invalid=state.max&&Number(state.max)<Number(state.min)
 $('#options').innerHTML=`<div class="cMeta cCount"><span aria-live="polite">${label.results} · ${list.length}</span>
 ${select('sort','',[['',t('По релевантности','Relevance')],['low',t('Сначала дешевле','Lowest price')],['high',t('Сначала дороже','Highest price')]],'')}</div>
 <div class="cPair" ${pair.length?'':'hidden'}><button data-showpair>${label.compare} · ${pair.length}</button>
 <button data-clearcomparison>${t('Очистить','Clear')}</button></div>
 <div role="status" class="cHint">${comparison?t('Нажмите «Сравнить» у двух позиций одной категории.','Select Compare on two items in the same category.'):''}</div>
 ${list.length?list.slice(0,max).map(a=>row(a.x)).join(''):`<div class="cEmpty"><h2>${invalid?t('Проверьте диапазон цен','Check the price range'):state.saved&&!favoriteCount()?t('Здесь будут избранные услуги','No saved services yet'):t('Совпадений нет','No results')}</h2><p>${state.saved&&!favoriteCount()?t('Нажмите на сердце рядом с названием услуги.','Use the heart next to a service to save it.'):t('Попробуйте другой запрос или снимите фильтры.','Try another search or clear the filters.')}</p><button class="bordered" data-reset>${label.reset}</button></div>`}
 ${max<list.length?`<button data-next class="bordered">${t('Показать ещё','Load more')} · ${list.length-max}</button>`:''}`
 $('[data-filter=sort]').setAttribute('aria-label',t('Сортировка','Sort by'))
 const badge=$('[data-saved] span')
 if(badge)badge.textContent=favoriteCount()
}

function save(push=false){
 const params=new URLSearchParams()
 for(const [k,v] of Object.entries(state))if(v)params.set(k,v)
 if(state.max||state.min)params.set('money',getMoney())
 const href=location.pathname+(params.size?'?'+params:'')+(push?'':location.hash)
 if(push)api.visit('catalog',href)
 else history.replaceState(null,'',href)
 api.syncLanguage()
}
function restore(id){
 const p=new URLSearchParams(location.search)
 state={}
 for(const k of [...criteria,'list','page','q','sort','saved','compare'])state[k]=(p.get(k)||'').slice(0,120)
 if(cat(id))state.category=id
 if(!cat(state.category))state.category=''
 if(!divisions.includes(state.division))state.division=''
 if(['rub','eur'].includes(p.get('money'))&&p.get('money')!==getMoney())api.setCurrency(p.get('money'))
 for(const k of ['min','max','page'])if(!/^\d{1,10}$/.test(state[k]))state[k]=''
}
function mount(root,id,hooks){
 host=root;route=id;api=hooks
 restore(id)
 expanded=matchMedia('(min-width:901px)').matches
 favorites=loadFav()
 draw()
}
function refresh(changeMoney=false){
 if(!host||!$('.c25'))return
 if(changeMoney){
  state.min=state.max=''
  save()
  draw()
 }else if($('.cCount'))results()
}
function reset(){
 if(route!=='catalog'){api.go('catalog');return}
 state={}
 save();draw();$('#sq').focus()
}
function filter(input){
 const k=input.dataset.filter
 state[k]=input.type==='number'&&!/^\d{0,10}$/.test(input.value)?'':input.value
 state.page=''
 if(k==='division')state.category=''
 if(k==='division'||k==='category'){
  state.sub=state.tech=state.type=''
  if(route!=='packs'){
   route='catalog'
   history.replaceState(null,'',location.pathname+location.search)
   api.routeChanged()
  }
 }
 state.list='1'
 save()
 if(k==='sort'){results();$('[data-filter=sort]').focus({preventScroll:true})}
 else if(['category','division'].includes(k)){
  expanded=true;draw();$('select[data-filter='+k+']').focus({preventScroll:true})
 }else results()
}
function compare(){
 const list=pair.map(id=>byID.get(id))
 const lines=[
 [t('Услуга','Service'),x=>x.name],
 [t('Стоимость','Price'),x=>price(x)+' / '+x.billingUnit],
 [label.unit,x=>x.included.join(' · ')],
 [t('Результат','Delivery'),x=>x.deliverables.join(' ')],
 [t('Срок','Timeline'),x=>x.estimatedDuration||t('После оценки','After review')],
 [t('Технологии','Technologies'),x=>x.technologies.join(', ')||'—']]
 api.popup('cCompare',label.compare,`<div class="cTable" style="--cols:${list.length}">${lines.map(([k,fn])=>`<h3>${k}</h3>${list.map(x=>`<div>${esc(fn(x))}</div>`).join('')}`).join('')}
 ${list.map(x=>`<button data-item="${x.id}">${t('Подробнее','Details')} ↗</button>`).join('')}</div>`)
}
function choosePair(x){
 const other=byID.get(pair[0])
 if(pair.includes(x.id))pair=pair.filter(k=>k!==x.id)
 else if(other&&(x.category!==other.category||x.pack!==other.pack)){
  $('.cHint').textContent=t('Выберите из того же раздела — ','Choose the same category — ')+cat(other.category).title+'. '+t('Для новой группы очистите сравнение.','Clear the selection to change groups.')
  return
 }else if(pair.length===2){
  $('.cHint').textContent=t('Уже выбраны две позиции. Откройте сравнение или снимите одну из них.','Two items selected. Compare or deselect an item.')
  return
 }else pair.push(x.id)
 results()
 $('[data-pair="'+x.id+'"]')?.focus({preventScroll:true})
 if(pair.length===2)compare()
 else if(pair.length)$('.cHint').textContent=t('Выберите вторую позицию из той же категории.','Choose another item from this category.')
}
function detail(x,info){
 const h=(a,b)=>b?`<h3>${a}</h3><p>${esc(b)}</p>`:''
 const links=ids=>ids.map(k=>byID.get(k)).filter(Boolean).map(y=>`<button data-item="${y.id}">${esc(y.name)} <span>${price(y)} ↗</span></button>`).join('')
 const group=(title,body)=>body?`<details><summary>${title}</summary>${body}</details>`:''
 const consult=t('Уточним по задаче','After scope review')
 const available=x.orderable
 const steps=t('Разберём материалы, согласуем смету и сроки. Покажем результат для проверки, затем передадим файлы и инструкции.','Review the brief, agree on budget and timing, check the result with you, then hand over the files and instructions.')
 return `<div class="cMeta"><span>${cat(x.category).title} · ${esc(x.part)}</span>${star(x)} ${api.curr()}</div>
 <div class="cSheet"><p class="cLead">${esc(x.text)}</p>
 ${x.pack?links(x.includes):x.included[0]!==x.text&&x.included[0]!==x.deliverables[0]?h(label.unit,x.included[0]):''}
 ${info}
 <div class="cMoney"><strong>${price(x)}</strong> ${available?' / '+esc(x.billingUnit):''}</div>
 ${available?`${x.deliverables[0]===x.text?'':'<p>'+esc(x.deliverables.join(' '))+'</p>'}
 <div class="cActions">${actions(x)}<button class="request bordered" data-discuss="${x.id}">${t('Обсудить','Discuss')} ${api.ico()}</button></div>`:
 `<p>${t('Заказ пока закрыт. Стоимость и сроки не утверждены.','Ordering is closed. Pricing and timing are not confirmed.')}</p>`}
 ${h(t('Для кого','For whom'),x.targetAudience.map(k=>audiences[k]).join(' · '))}
 ${h(t('Технологии','Technologies'),x.technologies.join(' · '))}
 ${x.tags.length>1? h(t('Варианты для отдельной оценки','Other variants by quote'),x.tags.filter(v=>v!==x.name).join(' · ')):''}
 ${available?group(t('Границы работ и материалы','Scope and materials'),h(t('В базовой цене','Included'),x.included.join(' · '))+h(t('Не входит в базовую цену','Excluded'),x.excluded.join(' '))+h(t('Что подготовить','What to prepare'),x.requirements.join(' ')))+
 group(t('Этапы и сроки','Process and timing'),`<p>${steps}</p>`+h(t('Срок','Timeline'),x.estimatedDuration||consult))+
 group(esc(x.faq[0]),`<p>${esc(x.faq[1])}</p>`):''}
 ${group(t('Дополнительные услуги','Optional services'),links(x.relatedServices))}
 ${group(t('Комплексные решения','Packages'),links(x.relatedPackages))}
 ${available?`<a href="service-${x.slug}${tail}">${t('Открыть страницу услуги','Open full page')} ↗</a>`:''}</div>`
}
document.addEventListener('input',e=>{
 if(e.target.matches('.c25 input[data-filter]'))filter(e.target)
})
document.addEventListener('change',e=>{
 if(e.target.matches('.c25 select[data-filter]'))filter(e.target)
})
document.addEventListener('click',e=>{
 const link=e.target.closest('a[data-branch]')
 if(link&&host?.contains(link)&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
  e.preventDefault()
  api.visit('catalog',link.href)
  api.routeChanged()
  mount(host,'catalog',api)
  api.syncLanguage()
  window.scrollTo(0,0)
  $('.cRail h1').focus({preventScroll:true})
  return
 }
 const hit=e.target.closest('button')
 if(!hit||!host)return
 const d=hit.dataset
 if(d.star){
  if(favorites.has(d.star))favorites.delete(d.star);else favorites.add(d.star)
  hit.setAttribute('aria-pressed',String(favorites.has(d.star)))
  try{localStorage.setItem('rm8.saved',JSON.stringify([...favorites]))}catch{}
  refresh()
  if(!hit.isConnected)($('[data-star="'+d.star+'"]')||$('[data-saved]'))?.focus({preventScroll:true})
 }else if(d.apply!=null){
  $('.cFilters').open=false
  const destination=$('.cBody')
  destination.scrollIntoView({block:'start'})
  $('.cCount select').focus({preventScroll:true})
 }else if(d.reset!=null)reset()
 else if(d.pair)choosePair(byID.get(d.pair))
 else if(d.clearcomparison!=null){pair=[];results()}
 else if(d.showpair!=null){
  if(pair.length===2)compare()
  else $('.cHint').textContent=t('Выберите ещё одну позицию из категории ','Select another item from ')+cat(byID.get(pair[0]).category).title
 }else if(d.next!=null){
  const n=Number(state.page)||1
  state.page=String(n+1);save();results()
  host.querySelectorAll('.cRow h2 button')[10*n]?.focus({preventScroll:true})
 }else if(d.all!=null||d.saved!=null||d.div||d.openfilters!=null){
  const saved=d.saved!=null&&!state.saved
  if(route!=='catalog'){
   route='catalog';history.replaceState(null,'',location.pathname);api.routeChanged()
  }
  state=d.div?{division:d.div}:{list:'1',saved:saved?'1':''}
  expanded=d.openfilters!=null||matchMedia('(min-width:901px)').matches
  save(!!d.div);draw();window.scrollTo(0,0)
  $(d.div?'.cRail h1':d.openfilters!=null?'.cFilters summary':'.cCount select')?.focus({preventScroll:true})
 }
})
function preview(e){
 const art=host?.querySelector('.cHome .art,.cPicker .cRail .art')
 const line=e.target.closest?.('[data-sprite]')
 if(!art||!line||(!matchMedia('(min-width:901px)').matches&&line.hasAttribute('data-branch'))||line.dataset.sprite===art.dataset.n)return
 const n=Number(line.dataset.sprite)
 art.dataset.n=n
 art.style.setProperty('--sprite',(n%3*50)+'% '+Math.floor(n/3)*100+'%')
 if(art.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
  art.animate([{opacity:.42,transform:'translateY(8px) scale(.97)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
}
document.addEventListener('pointerover',preview)
document.addEventListener('focusin',preview)
addEventListener('storage',e=>{if(e.key==='rm8.saved'){favorites=loadFav();refresh()}})
document.addEventListener('DOMContentLoaded',()=>{
 const p=new URLSearchParams(location.search),id=p.get('build')
 if(!id||!window.rmWizard)return
 p.delete('build')
 history.replaceState(null,'',location.pathname+(p.size?'?'+p:'')+location.hash)
 const opener=document.querySelector('[data-wizard]')
 window.rmWizard.open(opener,byID.get(id)?.orderable?id:undefined)
})
window.RMCatalog={mount,refresh,detail,price,categories}
})()
