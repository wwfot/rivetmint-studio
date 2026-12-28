/* RivetMint · Два берега */
(() => {
'use strict'
const $=(s,r=document)=>r.querySelector(s)
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s))
const ru=document.documentElement.lang==='ru'
const t=(ruText,enText)=>ru?ruText:enText
const suf=t('.html','-en.html')
const ico=(name='arrow')=>`<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`
const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const mount=$('#mount'), hero=$('#cover')?.innerHTML||mount.innerHTML, dialog=$('#panel')
const live='https://rivetmint-production.up.railway.app/'
const pages=location.hostname==='wwfot.github.io'
const desk=(pages?live:'')+'desk'+suf
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const catalog=window.RMCatalog
if(!catalog){
 if(mount.querySelector('.cLoading')){
  const error=document.createElement('p')
  error.setAttribute('role','alert')
  error.textContent=t('Каталог не загрузился. Проверьте соединение и обновите страницу.','Catalog unavailable. Check your connection and reload.')
  const retry=document.createElement('a')
  retry.href=location.href
  retry.textContent=t('Повторить','Try again')
  mount.querySelector('.cLoading').replaceWith(error,retry)
 }
 return
}
const cats=catalog.categories.map(c=>({...c,key:c.id})).concat({key:'biz',title:t('Для бизнеса','Business')})
const byCat=k=>cats.find(c=>c.key===k),db=window.offerings,find=id=>db.find(x=>x.id===id)
const packsTitle=t('Пакеты услуг','Service packages')
const catalogTitle=t('Каталог услуг','Service catalog')
const shopTitle=t('Магазин','Shop')
const labels={
 home:t('RivetMint — студия дизайна и разработки','RivetMint — Design and development studio'),
 catalog:t('Каталог услуг и цены','Service catalog and pricing'),shop:t('Магазин плагинов Minecraft','Minecraft plugin shop'),
 packs:packsTitle,...Object.fromEntries(cats.map(x=>[x.key,x.title]))
}
const legalRoute=k=>Object.hasOwn(labels,k)
const isCatalog=key=>legalRoute(key)&&key!=='home'&&key!=='shop'
function pathFor(key,useRu=ru) {
 const tail=useRu?'.html':'-en.html'
 if(key==='home')return useRu?'index.html':'en.html'
 if(key==='shop')return 'shop'+tail
 return 'catalog'+tail+(key==='catalog'?'':'#'+key)
}
const routeAttrs=k=>`href="${pathFor(k)}" data-go="${k}"`
const routeLink=(key,title,cls='')=>`<a ${routeAttrs(key)} class="${cls}">${title} ${ico()}</a>`
const link=(href,label,cls='')=>`<a href="${esc(href)}" class="${cls}">${label} ${ico()}</a>`
const projectData=window.shoreProject,selected=projectData.selected
let currency=t('rub','eur')
try {
 const unit=localStorage.getItem('rm.money')
 if(['eur','rub'].includes(unit))currency=unit
} catch {}
let shopQuery='',shopV='',paid='',memo='',key='',origin=null,noteTimer=0
let backup='',remember=false
addEventListener('beforeunload',event=>{
 if(memo.trim()&&!remember&&memo!==backup){
  event.preventDefault()
  event.returnValue=true
 }
})
const memoKey='rm.brief.tab'
try{
 const saved=sessionStorage.getItem(memoKey)
 if(saved){memo=saved.slice(0,16000);remember=true}
}catch{}
function saveMemo(){
 try{
  if(remember&&memo)sessionStorage.setItem(memoKey,memo)
  else sessionStorage.removeItem(memoKey)
 }catch{
  remember=false
  $('#keepBrief').checked=false
  $('#status').textContent=t('Браузер блокирует сохранение. Скопируйте текст.','Storage is blocked. Copy your brief.')
 }
}
let catalogY=0,lastCategory='',pendingReview=false
const money=n=>new Intl.NumberFormat(t('ru-RU','en-IE'),{style:'currency',currency:currency.toUpperCase(),maximumFractionDigits:0,minimumFractionDigits:0}).format(n)
const rate=o=>catalog.price(o)
const art=(index,cls='')=>`<i class="art ${cls}" aria-hidden="true" style="--sprite:${index%3*50}% ${Math.floor(index/3)*100}%"></i>`
const curr=()=>`<div class="currency" role="group" aria-label="${t('Валюта','Currency')}">${['rub','eur'].map((k,i)=>`<button data-unit="${k}" aria-label="${i?t('Евро','Euros'):t('Рубли','Roubles')}" aria-pressed="${currency===k}">${i?'€':'₽'}</button>`).join('')}</div>`
function search(value,placeholder) {
 return `<div class="search">${ico('search')}<input id="sq" type="search" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="${placeholder}" value="${esc(value)}" placeholder="${placeholder}"><button type="button" class="bare clear" ${value?'':'hidden'} aria-label="${t('Очистить','Clear search')}">${ico('x')}</button></div>`
}
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').trim()
// Ready products use the published builds, release panel and configuration editors.
const goods=[
 {id:'studio',title:'MintSupply Studio',tag:t('0.6 · Бета','0.6 · Beta'),kind:'Экономика economy',text:t('Скупщик ресурсов с фиксированными ценами. Настройте до 12 лавок, расставьте NPC и оформите меню в редакторе.','Sell resources at fixed prices. Configure up to 12 shops, place NPCs and design the menu in the editor.'),url:'supply'+suf,zip:'MintSupply-0.6.0-beta'},
 {id:'pro',title:'MintSupply Pro',tag:t('Платная бета','Paid beta'),kind:'Экономика economy',text:t('Цена меняется со спросом. Задайте лимиты на игрока и бонусы за репутацию, проверьте выплаты в журнале.','Prices follow demand. Set player limits and reputation bonuses and check payouts in the transaction log.'),url:'supply-pro'+suf+'#access'},
 {id:'welcome',title:'MintWelcome',tag:'/welcome',kind:'Общение community',text:t('Игрок получает приветствие при входе на сервер и по команде. Текст и цвета задаются в config.yml.','Welcome players on join or when they run a command. Edit colors and text in config.yml.'),zip:'MintWelcome-1.0.0'},
 {id:'links',title:'MintLinks',tag:'/links',kind:'Общение community',text:t('Показывает игроку ссылки на сайт, правила сервера и Discord в одном сообщении.','Give players your website, rules and Discord links in one message.'),zip:'MintLinks-1.0.0'},
 {id:'coords',title:'MintCoords',tag:'/coords',kind:'Навигация navigation',text:t('Показывает игроку его мир и координаты. Другие участники чата их не видят.','Show each player their current world and coordinates without posting them to public chat.'),zip:'MintCoords-1.0.0'}
].map(x=>({...x,version:x.url?'1.21.4':'1.20.4',deps:x.url?t('Paper или Purpur · Java 21 · Vault и плагин экономики','Paper or Purpur · Java 21 · Vault and an economy plugin'):t('Paper или Spigot · Java 17 и новее','Paper or Spigot · Java 17 or later')}))
const free=t('Бесплатно','Free')
function shop(){
 return `<section class="store"><div class="storeLead"><div><h1>${shopTitle}</h1><p>${t('Готовые плагины для Minecraft Java Edition','Ready-to-use plugins for Minecraft Java Edition')}</p></div>
 <div class="filtershop">
 <select aria-label="${t('Версия Minecraft','Minecraft version')}" id="version"><option value="">${t('Все версии','All versions')}</option><option>1.21.4</option><option>1.20.4</option></select>
 <select aria-label="${t('Стоимость','Price')}" id="payment"><option value="">${t('Любая цена','All prices')}</option><option value="free">${free}</option><option value="paid">${t('Платные','Paid')}</option></select>
 </div></div><div id="shopLookup" ${shopQuery?'':'hidden'}>${search(shopQuery,t('Поиск по товарам','Search products'))}</div><div id="products"></div>
 <div class="storeEnd">${link(desk+'#purchases',t('Покупки и лицензии','Purchases & licenses'),'more store19')}${link('plugin-tools'+suf,t('Наборы и настройка плагинов','Build a bundle & edit plugins'),'more')}${routeLink('catalog',t('Заказать разработку','Request custom work'),'more')}</div>
 <p class="legal">${t('Неофициальные продукты для Minecraft. Студия не связана с Mojang или Microsoft и не получила их одобрения.','Unofficial Minecraft products. Not approved by or associated with Mojang or Microsoft.')}</p></section>`
}
function products(){
 const fits=goods.filter(x=>norm(x.title+' '+x.tag+' '+x.kind+' '+x.text+' '+x.version+' '+x.deps).includes(norm(shopQuery))&&(!shopV||shopV===x.version)&&(!paid||(paid==='free'?x.zip:!x.zip)))
 const lead=fits.filter(x=>x.url),others=fits.filter(x=>!x.url)
 const list=others.map(p=>`<button type="button" class="product" aria-haspopup="dialog" data-product="${p.id}"><span class="prop"><i class="token" data-code="${p.id}" aria-hidden="true"></i></span><span class="command">${p.tag}</span><b>${p.title}</b><span>${p.text}</span><strong>${free} ${ico()}</strong></button>`).join('')
 const main=lead.length?`<article class="feature"><div class="info"><div class="caption">${t('Paper и Purpur','Paper and Purpur')} 1.21.4</div><h2>MintSupply</h2>
 <p>${t('Игроки сдают ресурсы скупщику и получают деньги на игровой баланс.','Players sell resources to an NPC and get paid in your server’s currency.')}</p>
 <div class="editions">${lead.map(p=>`<button aria-haspopup="dialog" data-product="${p.id}"><b>${p.zip?'Studio':'Pro'}</b><span>${p.zip?free:p.tag}</span>${ico()}</button>`).join('')}</div></div><div class="scene">${art(5)}</div></article>`:''
 $('#products').innerHTML=(main+(others.length?`<section class="free"><h2>${t('Для серверов 1.20.4','For 1.20.4 servers')}</h2><div class="units">${list}</div></section>`:''))||`<div class="none"><h2>${t('Нет товаров с такими условиями','No matching products')}</h2><p>${t('Попробуйте другое название или снимите фильтры.','Try another name or clear the filters.')}</p><button id="allProducts" class="key">${t('Показать все товары','Show all products')}</button></div>`
}
function badge(){
 const bag=$('.bag')
 bag.hidden=!selected.size
 $('sup',bag).textContent=selected.size
 bag.setAttribute('aria-label',t('Мой проект, выбрано услуг ','My project, selected items ')+selected.size)
}
function popup(kind,title,markup){
 $('#notice').hidden=true
 if(!dialog.open)origin=document.activeElement
 dialog.className=kind
 dialog.innerHTML=`<div class="topDlg"><h2 id="modalTitle">${esc(title)}</h2><button class="bare" data-close aria-label="${t('Закрыть','Close')}">${ico('x')}</button></div><div class="inside">${markup}</div>`
 if(!dialog.open)dialog.showModal()
 document.body.classList.add('locked')
 dialog.scrollTop=0;$('.topDlg button').focus({preventScroll:true})
}
dialog.addEventListener('close',()=>{
 if(dialog.open)return
 document.body.classList.remove('locked')
 if(origin?.isConnected)origin.focus({preventScroll:true})
 else if(origin?.dataset?.item)$(`[data-item="${origin.dataset.item}"]`)?.focus({preventScroll:true})
 origin=null
 const fragment=location.hash.slice(1)
 if(fragment==='project'||fragment.includes('/'))history.replaceState(null,'',pathFor(key).split('#')[0]+location.search+(key==='catalog'?'':'#'+key))
 syncLanguage()
})
dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return
 const b=dialog.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
})
function pick(id){
 const x=find(id)
 if(!x)return
 const [group,code]=id.split(':')
 const info=!x.legacy?'':x.pack?(group==='mc'?'minecraft':'business')+suf+'?kit='+code.slice(4)+'#bundles':
   group==='mc'?code+suf:group==='biz'?'business'+suf+'#service-'+code:''
 const rules=['auto:funpay','auto:playerok'].includes(id)?`<p class="explain">${t('Проверим допустимый доступ и','We check permitted access and')} <a href="${code==='funpay'?'https://funpay.com/trade/info':'https://playerok.com/terms-of-sale'}" target="_blank" rel="noopener noreferrer">${t('правила площадки','platform rules')} ↗</a>. ${t('Не отправляйте пароли или cookies.','Keep passwords and cookies private.')}</p>`:''
 const more=info?link(info,x.pack?t('Настроить пакет','Customize package'):t('Условия и варианты','Scope and options'),'more detailMore'):''
 popup('detail cDetail',x.name,catalog.detail(x,rules+more))
 history.replaceState(null,'',location.pathname+location.search+'#'+key+'/'+id)
 syncLanguage()
 dialog.dataset.focus=id
}
function product(id){
 const p=goods.find(p=>p.id===id)
 if(!p)return
 const featureLink=p.url||'plugin-tools'+suf+'?plugin='+id+'#editor'
 popup('detail detail-product',p.title,`<div class="context">${p.tag} · Minecraft ${p.version}</div>
 <p class="scope">${p.text}</p>
 <p class="explain">${p.deps}</p>
 <p class="explain">${p.zip?link('terms'+suf,t('Правила сайта','Website terms'),''):link('offer'+suf,t('Оферта и лицензия','Offer and license'),'')+' · '+link('payment'+suf,t('Оплата и возвраты','Payment and refunds'),'')}</p>
 <div class="baseprice">${p.zip?free:t('Ориентир — 990 ₽ или €14,90','Estimated price €14.90 or ₽990')}</div>
 ${p.zip?'':`<p class="explain">${t('Платная бета доступна по заявке. Условия и передачу плагина согласуем со студией.','The paid beta is available on request. Confirm the price and delivery with the studio before ordering.')}</p>`}
 <div class="ctas">${p.zip?`<a download href="shop/${p.zip}.zip" class="key">${t('Скачать ZIP','Download ZIP')} ${ico()}</a>`:''}
 ${link(featureLink,p.zip?t('Настроить','Configure'):t('Условия покупки','Purchase terms'),p.zip?'bordered':'key')}</div>
 ${link(p.url?p.url.split('#')[0]+'#guide':'plugin-tools'+suf+'#'+id,t('Возможности и установка','Features & setup'),'more detailMore')}`)
}
function selection(){return [...selected].map(find).filter(Boolean)}
function snapshot(){
 if(selection().length && window.rmWizard)return window.rmWizard.estimate()
 const items=selection().map(x=>({sourceId:x.id,name:x.name,direction:byCat(x.category||x.cat).title,
   qty:1,rub:x.rub,eur:x.eur,term:t('Уточняется','To be confirmed')}))
 const sum=k=>items.reduce((a,x)=>a+x[k],0)
 return {lang:t('ru','en'),items,rub:sum('rub'),eur:sum('eur')}
}
function summary(){
 const lines=selection().map(x=>byCat(x.category||x.cat).title+' — '+x.name+' ('+rate(x)+')')
 return [lines.join('\n'),memo.trim()].filter(Boolean).join('\n\n')
}
function project(){
 const fromMenu=dialog.open && dialog.classList.contains('menu')
   ? $('details[open]',dialog)?.dataset.group
   : dialog.open && dialog.classList.contains('draft') && $('[data-back-group]',dialog)?.dataset.backGroup
 const list=selection()
 const known=list.filter(x=>x.rub&&['fixed','from'].includes(x.priceType))
 const pending=list.length-known.length
 const subtotal=known.reduce((sum,o)=>sum+o[currency],0)
 const amount=known.length>0&&list.length>1?`<div class="subcost"><span>${t('Предварительно','Estimate')}</span><strong>${known.some(x=>x.priceType==='from')?t('от ','from '):''}${money(subtotal)}</strong>${pending?`<span>${t('Дополнительно по запросу','Additional items to quote')} · ${pending}</span>`:''}</div>`:''
 popup('draft',t('Мой проект','My project'),`<div class="choices">${list.map(x=>`<div><div><small>${byCat(x.category||x.cat).title}</small><b>${esc(x.name)}</b></div><strong>${rate(x)}</strong><button class="bare" data-remove="${x.id}" aria-label="${t('Убрать ','Remove ')}${esc(x.name)}">${ico('x')}</button></div>`).join('')}</div>
 ${amount}
 <a class="more" ${routeAttrs('catalog')}>${ico('plus')} ${t('Добавить услугу','Add a service')}</a>
 <button type="button" class="more" data-wizard>${t("Собрать проект по шагам","Plan step by step")} ${ico()}</button>\n <label for="notes">${t('Что хотите сделать?','What are you building?')}</label>
 <textarea rows="4" maxlength="16000" placeholder="${t('Например, нужен плейс для квеста на 12 игроков. Карта уже есть.','For example, a 12-player Roblox quest. The map is already built.')}" id="notes">${esc(memo)}</textarea>
 <label class="saveMemo"><input id="keepBrief" type="checkbox" ${remember?'checked':''}> ${t('Запомнить текст в этой вкладке','Keep the text in this tab')}</label>
 <p class="explain">${t('В новой вкладке проверьте текст и укажите контакт. Заявка уйдёт только после вашего подтверждения.','Review your brief in a new tab and add your contact details. Only you can submit the enquiry.')}</p>
 <div class="ctas"><button class="key" id="review">${t('К заявке','Review enquiry')} ${ico()}</button><button class="bordered" id="copy">${t('Скопировать','Copy brief')}</button></div>
 <output aria-live="polite" id="status"></output>
 <details class="draftTools"><summary>${t('Перенести проект','Transfer project')}</summary>
 <p class="explain">${t('Файл содержит текст и список услуг. На другом устройстве или домене откройте «Мой проект» и выберите этот файл. Цены обновятся по каталогу.','The file includes your text and services. Open My project on the other device or domain and select the file. Prices update from the catalog.')}</p>
 <div><button class="more" id="take">${t('Скачать JSON','Save JSON')}</button><button class="more" id="load">${t('Загрузить файл','Load file')}</button></div><input hidden type="file" id="restore" accept=".json,application/json">
 </details>
 <div class="alternatives">${link('brief'+suf+'#architect',t('Помочь с выбором','Help me choose'),'more')}<a href="https://discord.gg/U5yGSvmCv" class="more" target="_blank" rel="noopener">Discord ${ico()}</a></div>`)
 if(fromMenu){
  const back=document.createElement('button')
  back.type='button'
  back.className='bare return-menu'
  back.dataset.backGroup=fromMenu
  back.setAttribute('aria-label',t('Назад в меню','Back to menu'))
  back.innerHTML=ico('chev')
  back.onclick=()=>menu(fromMenu)
  $('.topDlg',dialog).prepend(back)
  back.focus({preventScroll:true})
 }
 const out=$('#status'),copy=$('#copy'),review=$('#review')
 function buttons(){
  review.disabled=!summary()||pendingReview
  copy.disabled=!summary()
  $("#take").disabled=!summary()
 }
 buttons()
 $('#keepBrief').onchange=e=>{remember=e.target.checked;saveMemo()}
 $('#notes').oninput=e=>{memo=e.target.value;buttons();copy.textContent=t('Скопировать','Copy brief');out.replaceChildren();if(remember)saveMemo()}
 $('#take').onclick=()=>{
  const data={format:'rivet-project-1',services:selection().map(x=>x.id),memo}
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
  a.download='RivetMint-project.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }
 const file=$('#restore')
 $('#load').onclick=()=>file.click()
 file.onchange=async()=>{
  try{
   const f=file.files[0]
   if(!f)return
   if(f.size>150000)throw Error()
   const data=JSON.parse(await f.text())
   if(data.format!=='rivet-project-1'||typeof data.memo!=='string'||!Array.isArray(data.services)||data.services.length>db.length||!data.services.every(id=>typeof id==='string'&&find(id)?.orderable))throw Error()
   const combined=[...new Set([memo,data.memo].filter(Boolean))].join('\n\n')
   if(combined.length>16000)throw Error()
   for(const id of data.services)projectData.toggle(id,true)
   memo=combined
   if(remember)saveMemo()
   project()
   $('#status').textContent=t('Проект добавлен. Проверьте состав и цены.','Project added. Check services and prices.')
  }catch{out.textContent=t('Проверьте файл проекта и длину текста до 16 000 знаков.','Check your project file and the 16,000 character limit.')}
  finally{file.value=''}
 }
 copy.onclick=async()=>{
  const text=summary()
  try{await navigator.clipboard.writeText(text);copy.textContent=t('Скопировано','Copied')}
  catch{
   out.innerHTML=`<span>${t('Скопируйте выделенный текст вручную.','Select and copy the brief below.')}</span><textarea rows="4" aria-label="${t('Текст проекта','Project brief')}" readonly></textarea>`
   const field=$('textarea',out);field.value=text;field.focus();field.select()
  }
 }
 review.onclick=()=>{
  if(pendingReview||!summary())return
  pendingReview=true;buttons()
  function fallback(){
    if(!pages&&window.rmInPlace){
     backup=memo
     if(window.rmInPlace(summary(),snapshot()))return
     backup=''
    }
    out.insertAdjacentHTML('beforeend',link(desk+'#orders',t('Открыть заявки','Open requests'),'more'))
    pendingReview=false;buttons()
  }
  if(!window.rmReview)return fallback()
  try{
   window.rmReview(summary(),message=>{
    out.textContent=message
    if(/не удалось|could not|сократите|shorten/i.test(message)){fallback();return}
    if(!/открываем|opening/i.test(message)){
     backup=memo
     pendingReview=false;buttons()
    }
   },snapshot())
  }catch{fallback()}
 }
}


function menu(expand=''){
 popup('menu',t('Меню','Menu'),window.shoreMenu({count:selected.size}))
 $('#alt17',dialog).href=$('header #language').href
 if(expand){
  const group=$(`[data-group="${expand}"]`,dialog)
  group.open=true
  $('.request',group).focus()
 }
}
function update(){
 if(isCatalog(key)){
  $('.lookup').setAttribute('aria-label',t('Поиск по каталогу услуг','Search services'))
  catalog.mount(mount,key,{pick,go,popup,search,ico,curr,currency:()=>currency,setCurrency:value=>{currency=value},syncLanguage,
    routeChanged:()=>{key='catalog';document.title=labels.catalog+' — RivetMint'}})
  return
 }
 if(key==='shop'){
  mount.innerHTML=shop();$('#version').value=shopV;$('#payment').value=paid;products()
  $('#version').onchange=e=>{shopV=e.target.value;products()}
  $('#payment').onchange=e=>{paid=e.target.value;products()}
 } else if(!$('.hero',mount))mount.innerHTML=hero
 $('.lookup').setAttribute('aria-label',key==='shop'?t('Поиск по товарам','Search products'):t('Поиск по каталогу услуг','Search services'))

 const input=$('#sq')
 if(!input)return
 input.oninput=()=>{
  shopQuery=input.value;products()

  $('.clear').hidden=!input.value
 }
 input.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'){
   input.value='';input.oninput()
   if(key==='shop'){$('#shopLookup').hidden=true;$('.lookup').focus()}
  }
  if(e.key==='Enter'&&input.value.trim()){
   e.preventDefault()
   $('#products [data-product]')?.click()
  }
 }
}
function syncLanguage(){
 const alt=$('#language'),fragment=location.hash.slice(1)
 const href=pathFor(key,!ru)
 const dialogLink=fragment==='project'||fragment.includes('/')
 alt.href=href.split('#')[0]+location.search+(dialogLink?location.hash:href.slice(href.split('#')[0].length))
}
function parseRoute(){
 const file=location.pathname.split('/').pop()
 const [frag,id]=location.hash.slice(1).split('/')
 const page=file==='shop'+suf?'shop':file==='catalog'+suf?'catalog':'home'
 if(page==='home'&&frag==='packs')return {key:'mc'}
 if(page==='shop'&&frag==='product')return {key:'shop',product:id}
 if(frag==='project')return {key:'catalog',project:true}
 return {key:legalRoute(frag)?frag:page,item:id}
}
function checkOldLinks(){
 const file=location.pathname.split('/').pop()
 const hash=location.hash.slice(1)
 const q=new URLSearchParams(location.search)
 let target=''
 if(file==='shop'+suf){
   if(['welcome','coords','links','editor','install','plugin-catalog','mint-form','shop-q','mc-version','open-pack','pack'].includes(hash)||q.has('plugin')||q.has('selection'))target='plugin-tools'
 }else if(!file||file==='index.html'||file==='en.html'){
   if(hash==='bundles')target=['brand','shop','sales','review'].includes(q.get('kit'))?'business':'minecraft'
   else if(['expertise','approach','process'].includes(hash))target='studio'
   else if(q.has('selection')||['architect','contact','directions','quick10','note10','brief','services'].includes(hash)||hash.startsWith('plan-'))target='brief'
   else if(['find-service','cards','video','design','plugins-custom','web','mods','packs','launchers','forums','audit','qa','performance','bots','plugins','request','goal','scope','share','message'].includes(hash))target='minecraft'
 }
 if(target){location.replace(target+suf+location.search+location.hash);return true}
 return false
}
function present(route,{initial=false,searching=false}={}){
 const previous=key
 key=route.key
 $('#notice').hidden=true
 if(dialog.open)dialog.close()
 const back=key==='catalog'&&isCatalog(previous)&&previous!=='catalog'&&!searching
 document.body.classList.remove('home','catalog','shop')
 document.body.classList.add(key==='home'?'home':key==='shop'?'shop':'catalog')
 for(const a of $$('header nav a')){
  if(a.dataset.go===key||(a.dataset.go==='catalog'&&isCatalog(key)))a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 }
 update();badge();syncLanguage()
 document.title=labels[key]+(key==='home'?'':' — RivetMint')
 const currentUrl=pathFor(key).split('#')[0]
 $('link[rel="canonical"]').href='https://wwfot.github.io/rivetmint-studio/'+(currentUrl==='index.html'?'':currentUrl)
 $('meta[name="theme-color"]').content=key==='home'?'#dceeff':'#ffffff'
 if(!initial)mount.focus({preventScroll:true})
 window.scrollTo(0,back?catalogY:0)
 if(back&&lastCategory)$(`.category[data-go="${lastCategory}"]`)?.focus({preventScroll:true})
 if(searching)$('#sq')?.focus()
 if(route.item&&find(route.item))pick(route.item)
 if(route.product)product(route.product)
 if(route.project)project()
}
// Use a native fragment entry, then give it the public path. A pushState
// entry followed by a hard reload can break subsequent navigation in WebKit.
let changingURL=false
function visit(k){
 const href=pathFor(k)
 if(new URL(href,location.href).href===location.href)return
 changingURL=true
 try{
   location.hash=k
   if(new URL(href,location.href).href!==location.href)history.replaceState(null,'',href)
 }finally{changingURL=false}
}
function go(k,opts={}){
 if(!legalRoute(k))return
 const previous=key
 if(previous==='catalog'){catalogY=scrollY;lastCategory=k}
 if(k==='catalog'&&!isCatalog(previous)){catalogY=0;lastCategory=''}
 if(dialog.open)dialog.close()
 if(!opts.back&&!opts.initial)visit(k)
 const paint=()=>present(opts.route||{key:k},opts)
 if(opts.initial||opts.quiet||reduce.matches||!previous||k===previous||opts.searching)return paint()
 const crossing=k==='home'||previous==='home'||(k==='shop')!==(previous==='shop')
 const anchor=k==='home'?'50% 50%':k==='shop'?'86% 82%':'16% 82%'
 if(crossing&&document.startViewTransition){
   document.documentElement.style.setProperty('--from',anchor)
   document.startViewTransition(paint).finished.catch(()=>{})
 }else{
   paint()
   if(!mount.animate)return
   if(crossing)mount.animate([{clipPath:'circle(0% at '+anchor+')'},{clipPath:'circle(150% at '+anchor+')'}],{duration:500,easing:'cubic-bezier(.27,.64,.18,1)'})
   else mount.animate([{opacity:.34,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})
 }
}
function lookup(){
 if(key==='shop'){$('#shopLookup').hidden=false;$('#sq').focus()}
 else if(isCatalog(key))$('#sq').focus()
 else go('catalog',{searching:true})
}
window.addEventListener('rm:wizardclose',()=>{if(dialog.open&&dialog.classList.contains('draft'))project()})
window.addEventListener('rm:catalog',()=>{
 badge()
 if(isCatalog(key))catalog.refresh()
})
document.addEventListener('click',e=>{
 const hit=e.target.closest('button,a')
 if(!hit)return
 const d=hit.dataset
 if(hit.tagName==='A'){
   if(d.go&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0){
     e.preventDefault()
     go(d.go)
   }
   return
 }
 if(hit.matches('.request,.bag')){
  if(d.discuss)projectData.toggle(d.discuss,true)
  return project()
 }
 if(hit.matches('.lookup'))return lookup()
 if(hit.matches('.burger'))return menu()
 if(hit.hasAttribute('data-close'))return dialog.close()
 if(hit.matches('.clear')){$('#sq').value='';$('#sq').oninput();$('#sq').focus();return}

 if(d.unit){
  currency=d.unit
  try{localStorage.setItem('rm.money',currency)}catch{}
  const detail=dialog.open&&dialog.classList.contains('detail')
  $$('[data-unit]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.unit===currency)))
  if(isCatalog(key))catalog.refresh(true)
  if(detail){pick(dialog.dataset.focus);$(`[data-unit="${currency}"]`,dialog)?.focus()}
  else if(!hit.isConnected)$(`[data-unit="${currency}"]`)?.focus({preventScroll:true})
  return
 }
 if(d.item)return pick(d.item)
 if(d.product)return product(d.product)
 if(d.choose){
   projectData.toggle(d.choose)
   if(dialog.open)dialog.close()
   else mount.querySelector('[data-choose="'+d.choose+'"]')?.focus({preventScroll:true})
   const label=projectData.includes(d.choose)?t('Добавлено в проект','Added to project'):t('Убрано из проекта','Removed from project')
   const note=$('#notice')
   note.hidden=false;note.innerHTML=label+' '+ico('chev')
   clearTimeout(noteTimer)
   noteTimer=setTimeout(()=>{if(document.activeElement!==note)note.hidden=true},2600)
   return
 }
 if(d.remove){projectData.toggle(d.remove);return project()}
 if(hit.id==='allProducts'){paid='';shopV='';shopQuery='';update();return}
 if(hit.id==='replay'){
   dialog.close()
   if(key!=='home')go('home',{quiet:true})
   window.shoreIntro?.play(true)
 }
})
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!dialog.open){
  e.preventDefault()
  window.shoreIntro?.stop()
  lookup()
 }
})
function syncRoute(){
 if(changingURL||checkOldLinks()||location.hash==='#mount')return
 window.shoreIntro?.stop()
 const route=parseRoute()
 go(route.key,{route,back:true,quiet:true})
}
if(checkOldLinks())return
const initial=parseRoute()
go(initial.key,{initial:true,route:initial})
window.addEventListener('popstate',syncRoute)
window.addEventListener('hashchange',event=>{
 if(event.newURL===location.href&&location.hash!=='#mount'&&key!==parseRoute().key)syncRoute()
})
})()
