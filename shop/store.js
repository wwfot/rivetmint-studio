(()=>{
'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const t=(ru,en)=>document.documentElement.lang==='ru'?ru:en
const query=$('#shop-q'),pack=$('#pack'),info=$('#details')
const version=$('#mc-version')
const utilityVersion='1.20.4',supplyVersion='1.21.4'
const matchVersion=v=>!version||version.value==='all'||version.value===v
const key='rm.plugins.v1'
const terms={
 welcome:'приветствие вход игрок join greeting',
 links:'сайт правила дискорд ссылки link discord community',
 coords:'мир координаты положение position location xyz'
}
const products=all('[data-product]').map(el=>{
 const id=el.dataset.product
 const name=el.querySelector('h2').textContent
 return {el,id,name,add:el.querySelector('[data-add]'),url:el.querySelector('a[download]').getAttribute('href'),
  keywords:[name,utilityVersion,'paper spigot java 17 java17 1.0.0 бесплатно free',el.querySelector('p').textContent,'/'+id,terms[id]].join(' ').toLowerCase()}
}).sort((a,b)=>Object.keys(terms).indexOf(a.id)-Object.keys(terms).indexOf(b.id))
let selected=new Set(),category='all',persistent=true
function load(){
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  selected=new Set(products.filter(p=>Array.isArray(saved)&&saved.includes(p.id)).map(p=>p.id))
 }catch{selected=new Set()}
}
function announce(msg){$('#shop-status').textContent=msg}
function filter(){
 const words=query.value.trim().toLowerCase().split(/\s+/)
 const supply=$('.ms-banner:not(.mp-store)')
 const terms='mintsupply mint supply /supply скупщик ресурсы экономика рынок цена товары продажа лавки магазин меню market resources economy sell shops npc нпс menu paper purpur java 21 java21 vault бета beta '+supplyVersion
 const market=matchVersion(supplyVersion)&&['all','market'].includes(category)
 supply.hidden=!market||!words.every(w=>(terms+' studio lite бесплатно free 0.6.0 фиксированные цены fixed prices').includes(w))
 let count=supply.hidden?0:1
 const pro=$(".mp-store")
 if(pro){pro.hidden=!market||!words.every(w=>(terms+' pro premium платная paid премиум лимиты спрос репутация динамические цены журнал выплат demand limits quotas reputation dynamic pricing ledger').includes(w));if(!pro.hidden)count++}
 for(const {el,keywords} of products){
  el.hidden=!matchVersion(utilityVersion)||(category!=='all'&&category!==el.dataset.category)||!words.every(w=>keywords.includes(w))
  if(!el.hidden) count++
 }
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category)))
 $('#clear-search').hidden=!query.value
 $('.shop-meta').hidden=!products.some(p=>!p.el.hidden)
 $('.no-match').hidden=!!count
 announce(t('Найдено ','Results ')+count)
}
all('[data-filter]').forEach(b=>b.onclick=()=>{category=b.dataset.filter;filter()})
version?.addEventListener('change',filter)
query.oninput=filter
$('#clear-search').onclick=()=>{query.value='';filter();query.focus()}
function resetFilters(){
 category='all'
 if(version)version.value='all'
 query.value=''
 filter()
}
$('#reset-shop').onclick=()=>{resetFilters();query.focus()}
const addLabel=t('Добавить в набор','Add to pack'),removeLabel=t('Убрать из набора','Remove from pack')
function badge(){
 const toggleButton=info.querySelector('#toggle-plugin')
 if(toggleButton)toggleButton.textContent=selected.has(toggleButton.dataset.plugin)?removeLabel:addLabel
 $('#review-pack').hidden=!selected.size
 $('#review-pack span').textContent='('+selected.size+')'
 $('#pack-size').textContent=selected.size
 $('#pack-size').classList.toggle('full',!!selected.size)
 for(const p of products){
  const has=selected.has(p.id)
  p.add.setAttribute('aria-label',(has?removeLabel:addLabel)+' · '+p.name)
  p.add.setAttribute('aria-pressed',String(has))
  p.add.querySelector('path').setAttribute('d',has?'M4 13l5 5L20 6':'M5 12h14M12 5v14')
 }
}
function toggle(p){
 if(selected.has(p.id))selected.delete(p.id)
 else selected.add(p.id)
 try{localStorage.setItem(key,JSON.stringify([...selected]));persistent=true}catch{persistent=false}
 badge()
 announce(t('В наборе ','In pack ')+selected.size)
}
function renderPack(){
 const focused=document.activeElement
 const activeId=focused?.dataset.remove
 const items=products.filter(p=>selected.has(p.id))
 $('#pack-list').innerHTML=items.map(p=>'<div class="pack-item" data-product-icon="'+p.id+'"><img width="60" height="60" alt="" src="shop/'+p.id+'.webp"><b>'+p.name+'</b><button data-remove="'+p.id+'" aria-label="'+removeLabel+' · '+p.name+'">×</button></div>').join('')
 const a=$('#pack-download')
 a.hidden=!items.length
 if(items.length)a.setAttribute('href',items.length===1?items[0].url:'shop/RivetMint-'+items.map(p=>p.id).join('-')+'-1.0.0.zip')
 else a.removeAttribute('href')
 $('#pack-note').textContent=(items.length?t('Бесплатно · Плагины и инструкция в одном ZIP.','Free · Plugins and installation guide in one ZIP.'):t('Нажмите плюс на карточке плагина, чтобы добавить его в набор.','Use the plus button on a plugin to add it to your pack.'))+
  (persistent?'':t(' Набор доступен до закрытия страницы.',' The pack is available until you leave the page.'))
 if(activeId||(focused===a&&!items.length)){
  const next=all('#pack-list [data-remove]').find(b=>b.dataset.remove===activeId)
  ;(next||$('#continue')).focus()
 }
}
$('#pack-note').setAttribute('role','status')
$('#pack-list').onclick=e=>{
 const b=e.target.closest('[data-remove]')
 if(!b)return
 const i=all('#pack-list [data-remove]').indexOf(b)
 toggle(products.find(p=>p.id===b.dataset.remove))
 renderPack()
 const left=all('#pack-list [data-remove]')
 ;(left[i]||left[i-1]||$('#continue')).focus()
}
let trigger=null,linked=false
function show(d,b){
 trigger=b
 if(!d.open)d.showModal()
 d.scrollTop=0
}
$('#review-pack').onclick=$('#open-pack').onclick=e=>{renderPack();show(pack,e.currentTarget)}
function details(p,b,fromLink=false){
 linked=fromLink
 const row=(k,v)=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>'
 const link=p.el.querySelector('a[download]').cloneNode(true)
 $('#info').innerHTML='<h2 id="plugin-name">'+p.name+'</h2><p>'+p.el.querySelector('p').textContent+'</p><dl>'+
 row(t('Версия','Version'),'1.0.0')+row(t('Сервер','Server'),'Paper / Spigot 1.20.4')+row(t('Команда','Command'),'/'+p.id)+
 row(t('Право доступа','Permission'),p.name.toLowerCase()+'.use')+'</dl><p>'+p.el.querySelector('template').content.textContent+
 '</p><div class="info-controls"><button class="rm-outline" id="toggle-plugin"></button></div>'+
 '<button class="copy">'+t('Скопировать ссылку','Copy link')+'</button><input readonly hidden aria-label="'+t('Ссылка','Link')+'">'
 $('.info-controls').prepend(link)
 const edit=p.el.querySelector('[data-edit]')
 const customize=edit.cloneNode(true)
 customize.onclick=e=>{
  e.preventDefault()
  trigger=null
  info.close()
  edit.click()
 }
 $('.info-controls').append(customize)
 const add=$('#toggle-plugin')
 add.dataset.plugin=p.id
 add.textContent=selected.has(p.id)?removeLabel:addLabel
 add.onclick=()=>toggle(p)
 $('#info .copy').onclick=async e=>{
  const button=e.currentTarget
  const url=new URL(location.pathname,location.href)
  url.hash=p.id
  try{
   await navigator.clipboard.writeText(url.href)
   button.textContent=t('Ссылка скопирована','Link copied')
  }catch{
   const input=$('#info input')
   input.hidden=false;input.value=url.href;input.focus();input.select()
  }
 }
 show(info,b)
}
for(const p of products){
 p.add.onclick=()=>toggle(p)
 p.el.querySelectorAll('[data-info],[data-more]').forEach(b=>b.onclick=()=>details(p,b))
}
for(const d of [info,pack]){
 d.addEventListener('click',e=>{
  if(e.target.closest('[data-dismiss]'))d.close()
  if(e.target!==d)return
  const r=d.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
 })
 d.onclose=()=>{
  if(d.open)return
  if(d===info&&linked){
   linked=false
   if(products.some(p=>'#'+p.id===location.hash))history.replaceState(history.state,'',location.pathname+location.search)
  }
  if(trigger?.hidden)$('#open-pack').focus()
  else trigger?.focus({preventScroll:true})
 }
}
function openLink(){
 const p=products.find(p=>'#'+p.id===location.hash)
 if(p){
  if(p.el.hidden)resetFilters()
  details(p,p.el.querySelector('[data-info]'),true)
 }else if(info.open)info.close()
}
addEventListener('hashchange',openLink)
function syncPack(){
 load()
 badge()
 if(pack.open)renderPack()
}
addEventListener('storage',e=>{if(!e.key||e.key===key)syncPack()})
addEventListener('pageshow',e=>{if(e.persisted&&persistent){syncPack();filter()}})
load();badge();filter();openLink()
})()
