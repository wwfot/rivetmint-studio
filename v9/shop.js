/* Plugin pages share an edition switch and a keyboard-accessible section picker. */
(()=>{
'use strict'
function init(){
 const main=document.querySelector('main:is(.shop,.ms,.mp)')
 if(!main || main.classList.contains('rm9-market'))return
 const shop=main.classList.contains('shop'),pro=main.classList.contains('mp')
 const premium=main.classList.contains('ms')&&new URLSearchParams(location.search).get('pro')==='1'
 const ru=document.documentElement.lang==='ru',t=(a,b)=>ru?a:b
 const path=id=>id+(ru?'':'-en')+'.html'
 const el=(name,cls,value)=>{
  const node=document.createElement(name)
  if(cls)node.className=cls
  if(value)node.textContent=value
  return node
 }
 const nav=el('nav','rm9-editions')
 nav.setAttribute('aria-label',t('Плагины и версии','Plugins and editions'))
 const links=el('div','rm9-links')
 for(const [id,label,active] of [
  ['shop',t('Магазин','Shop'),shop],
  ['supply','Studio',!shop&&!pro&&!premium],
  ['supply-pro','Pro',pro||premium]
 ]){
  const a=el('a','',label)
  a.href=path(id)
  if(active&&!premium){a.setAttribute('aria-current','page');a.href='#main'}
  links.append(a)
 }
 if(premium){
  const editor=el('span','',t('Редактор','Editor'))
  editor.setAttribute('aria-current','page')
  links.append(editor)
 }
 nav.append(links)
 const picker=el('select','rm9-picker')
 const jump=t('Перейти к разделу','Jump to section')
 picker.setAttribute('aria-label',jump)
 picker.add(new Option(jump,''))
 if(shop)main.querySelector('.shop-tools').id='plugin-catalog'
 const targets=shop?[
  ['plugin-catalog',t('Каталог','Catalogue')],['editor',t('Редактор конфигурации','Configuration editor')],
  ['install',t('Установка','Installation')]
 ]:pro?[
  ['exchange',t('Симулятор рынка','Market simulator')],['guide',t('О плагине','Plugin guide')],
  ['economy',t('Цены и репутация','Pricing and reputation')],['ledger',t('Журнал выплат','Ledger')],
  ['access',t('Получить Pro','Get Pro')]
 ]:[
  ['guide',t('О плагине','Plugin guide')],['setup',t('Установка','Installation')],['studio',t('Выбор лавки','Select shop')],
  ['pro-settings',t('Экономика Pro','Pro economy')],['designer',t('Дизайн по описанию','Design from text')],
  ['themes',t('Оформление','Themes')],['player',t('Меню и тест продажи','Menu and play test')],
  ['npc',t('Настройки NPC','NPC settings')],['ms-list',t('Товары и цены','Items and prices')]
 ]
 for(const [id,label] of targets){
  const target=document.getElementById(id)
  if(target&&(!target.hidden||premium))picker.add(new Option(label,id))
 }
 picker.addEventListener('change',()=>{
  const target=document.getElementById(picker.value)
  picker.selectedIndex=0
  if(!target)return
  if(target.tagName==='DETAILS')target.open=true
  const focus=target.querySelector('summary')||target
  if(!focus.matches('summary,a,input,button,select,textarea,[tabindex]'))focus.tabIndex=-1
  focus.focus({preventScroll:true})
  target.scrollIntoView({block:'start'})
 })
 nav.append(picker)
 main.querySelector(':scope > :is(.back,.mp-back)')?.remove()
 main.prepend(nav)
 main.classList.add('rm9-market')
 if(shop){
  const free=main.querySelector('.ms-banner:not(.mp-store)'),paid=main.querySelector('.mp-store')
  const editions=el('div','rm9-shelf')
  free.before(editions)
  editions.append(free,paid)
  const switches=[
   [free,t('Бесплатно','Free'),t('Фиксированные цены, до 12 лавок, NPC и визуальный редактор меню.','Fixed prices, up to 12 shops, NPCs and a visual menu editor.'),t('Открыть Studio','Open Studio')],
   [paid,t('Платная бета','Paid beta'),t('Всё из Studio, плюс динамические цены, лимиты, репутация и журнал выплат.','Everything in Studio plus dynamic pricing, quotas, reputation and a payment ledger.'),t('Попробовать Pro','Try Pro')]
  ]
  for(const [a,tag,description,cta] of switches){
   const info=a.querySelector('div')
   info.querySelector('span').textContent=description
   info.prepend(el('small','rm9-badge',tag+' · 1.21.4'))
   a.querySelector('strong').textContent=cta+' →'
  }
  // An original isometric price chart for the dynamic edition.
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 220 180')
  svg.setAttribute('aria-hidden','true')
  svg.innerHTML='<path fill="#21374d" d="M7 140 74 105 213 133 146 170Z"/>'+
   [34,68,47,105].map((h,i)=>{
    const x=16+i*45,y=120+i*6
    const [top,left,right]=i===3?['#ffeb99','#f7b348','#b96927']:['#d5f3ff','#8dceff','#4e86c1']
    return '<g transform="translate('+x+' '+y+')"><path fill="'+left+'" d="M0 0l19 10v-'+h+'L0 -'+h+'Z"/><path fill="'+right+'" d="M19 10l19 -10v-'+h+'l-19 10Z"/><path fill="'+top+'" d="M0 -'+h+'l19 -10 19 10-19 10Z"/></g>'
   }).join('')
  paid.prepend(svg)
  const meta=main.querySelector('.shop-meta')
  meta.prepend(el('b','',t('Серверные утилиты','Server utilities')))
  const search=main.querySelector('#shop-q')
  search.placeholder=t('Название или команда','Name or command')
  const lead=el('p','rm9-shop-lead',t('Настройте экономику сервера или соберите набор для чата и навигации. Перед загрузкой проверьте версию Minecraft.','Configure your server economy or build a pack for chat and navigation. Check the Minecraft version before downloading.'))
  main.querySelector('.shop-heading').after(lead)
 }else if(!pro){
  const form=main.querySelector('#ms-form')
  const shortcuts=el('nav','rm9-editor-links')
  shortcuts.setAttribute('aria-label',t('Разделы редактора','Editor sections'))
  for(const [id,label] of targets.slice(3)){
   const section=document.getElementById(id)
   if(!section||(section.hidden&&!premium))continue
   const a=el('a','',label)
   a.href='#'+id
   shortcuts.append(a)
  }
  form.before(shortcuts)
 }else{
  const c=main.querySelector('.mp-links')
  const demo=el('a','rm9-sale-demo',t('Пробная продажа ↓','Try a sale ↓'))
  demo.href='#exchange'
  c.prepend(demo)
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true})
else init()
})()
