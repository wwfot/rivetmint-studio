(()=>{
'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const ru=document.documentElement.lang==='ru'
const t=(a,b)=>ru?a:b
const icon=k=>'<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><use href="#si-'+k+'"/></svg>'
const dishes=[
 ['Буррата с томатами','Burrata & tomatoes',16,240,'Базилик, оливковое масло и спелые томаты','Basil, extra virgin olive oil and ripe tomatoes','Молоко','Milk'],
 ['Аранчини','Arancini',12,180,'Рисовые шарики с моцареллой и томатным соусом','Crisp rice balls with mozzarella and tomato sauce','Молоко, глютен, яйца','Milk, gluten, eggs'],
 ['Крудо из сибаса','Sea bass crudo',19,140,'Сырой сибас, апельсин, грейпфрут и фенхель','Raw sea bass, orange, grapefruit and fennel','Рыба','Fish'],
 ['Лингвини с креветками','Prawn linguine',28,320,'Креветки на гриле, чеснок, чили и петрушка','Grilled prawns, garlic, chilli and parsley','Ракообразные, глютен, яйца','Crustaceans, gluten, eggs'],
 ['Ризотто с трюфелем','Truffle risotto',24,280,'Белые грибы, чёрный трюфель и пармезан','Porcini mushrooms, black truffle and parmesan','Молоко, сельдерей','Milk, celery'],
 ['Осьминог на гриле','Grilled octopus',32,270,'Картофельный крем, томаты конфи и травы','Potato purée, confit tomatoes and herbs','Моллюски, молоко','Molluscs, milk'],
 ['Тирамису','Tiramisù',11,150,'Маскарпоне, савоярди, эспрессо и какао','Mascarpone, savoiardi, espresso and cocoa','Яйца, глютен, молоко','Eggs, gluten, milk'],
 ['Канноли','Cannoli',10,130,'Сладкая рикотта, фисташки и цедра апельсина','Sweet ricotta, pistachios and orange zest','Молоко, фисташки, глютен, яйца','Milk, pistachios, gluten, eggs'],
 ['Лимонный сорбет','Lemon sorbet',9,120,'Лимоны, сахарный сироп и свежая цедра','Fresh lemons, simple syrup and grated zest'],
 ['Аранчата','Aranciata',8,300,'Красный апельсин, содовая и лёд','Blood orange, soda water and ice'],
 ['Лимонад с базиликом','Basil lemonade',8,300,'Лайм, базилик, лимон и минеральная вода','Lime, basil, lemon and mineral water'],
 ['Эспрессо','Espresso',4,35,'Арабика тёмной обжарки, ноты ореха и шоколада','Dark-roast arabica with notes of hazelnut and chocolate']
].map(([a,b,price,size,c,d,e,f],id)=>({id,name:t(a,b),price,size:size+(id<9?t(' г',' g'):t(' мл',' ml')),info:t(c,d),allergens:t(e,f)}))
const money=n=>'€'+n
const art=id=>{
  const x=(id%4*103+1.5)/312*100,y=(Math.floor(id/4)*103+1.5)/209*100
  return '<span class="food" aria-hidden="true" style="--x:'+x+'%;--y:'+y+'%"></span>'
}
function read(key){
  try{return JSON.parse(localStorage.getItem('salina.'+key))}catch{return null}
}
function persist(key,value){
  try{
    if(value===null)localStorage.removeItem('salina.'+key)
    else localStorage.setItem('salina.'+key,JSON.stringify(value))
    return true
  }catch{return false}
}
const clampQuantities=raw=>dishes.map(({id})=>Array.isArray(raw)&&Number.isInteger(raw[id])&&raw[id]>=0&&raw[id]<=20?raw[id]:0)
let basket=clampQuantities(read('basket'))
const quantity=items=>items.reduce((a,b)=>a+b,0)
const total=items=>items.reduce((sum,n,id)=>sum+n*dishes[id].price,0)
let toastTimer
function notify(msg){
  $('#toast').textContent=msg
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>$('#toast').textContent='',2500)
}
const head=$('header')
function scrollBar(){head.classList.toggle('stuck',scrollY>45)}
scrollBar()
addEventListener('scroll',scrollBar,{passive:true})
function toggleNav(on){
  head.classList.toggle('open',on)
  $('#hamburger').setAttribute('aria-expanded',String(on))
}
$('#hamburger').onclick=e=>{
  const on=!head.classList.contains('open')
  toggleNav(on)
  if(on&&e.detail===0)$('#nav a').focus()
}
document.addEventListener('click',e=>{if(!e.target.closest('#hamburger'))toggleNav(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&head.classList.contains('open')){
    toggleNav(false)
    $('#hamburger').focus()
  }
})
head.addEventListener('focusout',e=>{if(!head.contains(e.relatedTarget))toggleNav(false)})
function langURL(){$('#lang').hash=location.hash}
langURL()
addEventListener('hashchange',langURL)
const captions=t(['Главный зал','Терраса','Кухня'],['Dining room','Terrace','Kitchen'])
let frame=0
function slide(dir){
  frame=(frame+dir+3)%3
  all('.pictures>*').forEach((el,i)=>el.classList.toggle('visible',frame===i))
  $('#n').textContent='0'+(frame+1)
  $('#caption').textContent=captions[frame]
}
$('#prev').onclick=()=>slide(-1)
$('#next').onclick=()=>slide(1)
let swipe
$('.hero').addEventListener('touchstart',e=>{swipe=e.touches.length===1?e.touches[0]:null},{passive:true})
$('.hero').addEventListener('touchend',e=>{
  if(!swipe||!e.changedTouches.length)return
  const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY
  if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.8)slide(dx>0?-1:1)
  swipe=null
},{passive:true})

const cart=$('#cart'),dish=$('#dish'),booking=$('#booking')
for(const d of [cart,dish,booking]){
  d.addEventListener('click',e=>{
    if(e.target.closest('[data-close]'))d.close()
    if(e.target!==d)return
    const box=d.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)d.close()
  })
}
function show(dialog){
  const active=$('dialog[open]')
  if(active&&active!==dialog)active.close()
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
function quantities(id){
  const n=basket[id], name=dishes[id].name
  const control=(key,label,symbol,disabled=false)=>'<button data-'+key+'="'+id+'" aria-label="'+label+' · '+name+'" '+(disabled?'disabled':'')+'>'+icon(symbol)+'</button>'
  if(!n)return '<button class="round" data-add="'+id+'" aria-label="'+t('Добавить','Add')+' · '+name+'">'+icon('add')+'</button>'
  return '<div class="qty">'+control('less',t('Уменьшить','Decrease'),'less')+'<span>'+n+'</span>'+control('more',t('Увеличить','Increase'),'add',n>=20)+'</div>'
}
function tally(){
  const n=quantity(basket)
  $('#count').textContent=n
  $('#bag').setAttribute('aria-label',t('Корзина, количество ','Basket, item count ')+n)
  $('#subtotal').textContent=n?'· '+money(total(basket)):''
}
function renderMenu(category){
  all('[data-cat]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===category)))
  $('#dishes').innerHTML=dishes.slice(category*3,category*3+3).map(d=>
    '<article data-dish="'+d.id+'"><button data-open="'+d.id+'" aria-haspopup="dialog">'+art(d.id)+'<span class="dish-title">'+d.name+'</span></button>'+
    '<p>'+d.info+'</p><div class="dish-foot"><span class="price">'+money(d.price)+'</span><div data-picker="'+d.id+'">'+quantities(d.id)+'</div></div></article>'
  ).join('')
}
all('[data-cat]').forEach((b,i)=>b.onclick=()=>renderMenu(i))
function showDish(id){
  const d=dishes[id]
  $('#dish-body').innerHTML=art(id)+'<div class="dish-copy"><h2 id="dish-name">'+d.name+'</h2><p>'+d.info+'</p><p class="note">'+d.size+
    (d.allergens?' · '+t('Содержит ','Contains ')+d.allergens.toLowerCase():'')+
    '</p><div class="dish-foot"><strong>'+money(d.price)+'</strong><div data-picker="'+id+'">'+quantities(id)+'</div></div>'+
    '<button class="text-btn" data-cart>'+t('Открыть корзину','View basket')+icon('right')+'</button></div>'
  show(dish)
}
function renderCart(){
  const items=dishes.filter(d=>basket[d.id])
  $('#lines').innerHTML=items.map(d=>
    '<div class="cart-item">'+art(d.id)+'<div class="item-text"><strong>'+d.name+'</strong><p>'+money(d.price)+' · '+d.size+'</p>'+quantities(d.id)+
    '</div><span class="price">'+money(d.price*basket[d.id])+'</span><button data-remove="'+d.id+'" aria-label="'+t('Убрать','Remove')+' · '+d.name+'">'+icon('bin')+'</button></div>'
  ).join('')
  $('#bill').innerHTML=(items.length?
    '<div class="bill"><span>'+t('Итого','Total')+'</span><strong>'+money(total(basket))+'</strong></div><button id="checkout" class="pill dark">'+t('Выбрать столик','Find a table')+icon('right')+'</button>'+
    '<p class="note">'+t('Блюда войдут в план ужина. Заказ и оплата не оформляются.','Your dishes will be added to your dinner plan. No order or payment will be made.')+'</p>':
    '<p class="note">'+t('В корзине пока пусто. Выберите блюда для своего ужина.','Your basket is empty. Choose dishes for your dinner.')+'</p>')+
    '<a class="text-btn" href="#menu" data-close>'+icon('left')+t('Вернуться к меню','Back to menu')+'</a>'
}
function update(btn){
  const key=Object.keys(btn.dataset)[0],id=Number(btn.dataset[key])
  const container=btn.closest('[data-picker]')||cart
  const focused=btn===document.activeElement
  basket[id]=key==='remove'?0:Math.min(20,Math.max(0,basket[id]+(key==='less'?-1:1)))
  const stored=persist('basket',basket)
  tally()
  all('[data-picker="'+id+'"]').forEach(el=>el.innerHTML=quantities(id))
  if(cart.open)renderCart()
  if(focused){
    const target=container.querySelector('[data-'+key+'="'+id+'"]:enabled')||container.querySelector('[data-more="'+id+'"]:enabled,[data-less="'+id+'"],[data-add]')||container.querySelector('[data-close]')
    target?.focus({preventScroll:true})
  }
  if(!$('dialog[open]'))notify(stored?t('В корзине · ','Basket · ')+money(total(basket)):t('Корзина доступна до закрытия страницы','Basket available until you leave the page'))
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.matches('[data-open]'))showDish(Number(b.dataset.open))
  if(b.matches('[data-add],[data-more],[data-less],[data-remove]'))update(b)
  if(b.matches('#bag,[data-cart]')){renderCart();show(cart)}
  if(b.matches('[data-book],#checkout'))openBooking(b.id==='checkout')
})
renderMenu(0)
tally()

// The timetable is a local demonstration. Times always refer to Sicily.
const clock=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
const calendar=new Intl.DateTimeFormat(t('ru-RU','en-GB'),{dateStyle:'long',timeZone:'UTC'})
const dayPlus=(date,n)=>new Date(Date.parse(date+'T12:00:00Z')+n*86400000).toISOString().slice(0,10)
const times=Array.from({length:20},(_,i)=>String(12+Math.floor(i/2))+':'+(i%2?'30':'00'))
function bounds(){
  const parts=Object.fromEntries(clock.formatToParts(new Date()).map(x=>[x.type,x.value]))
  const today=[parts.year,parts.month,parts.day].join('-')
  const cutoff=Number(parts.hour)*60+Number(parts.minute)+30
  return {today,cutoff,min:cutoff>1290?dayPlus(today,1):today,max:dayPlus(today,30)}
}
const day=$('#date'),time=$('#time'),guests=$('#guests'),form=$('#select')
const capacity=[2,2,4,6,2,4,4,6]
const zone=i=>i<4?t('Терраса','Terrace'):t('Главный зал','Dining room')
function timeOK(p,b){
  const slot=times.indexOf(p.time)
  return slot>=0&&p.date>=b.min&&p.date<=b.max&&(p.date!==b.today||720+30*slot>=b.cutoff)
}
function available(i,p){
  const seed=Number(p.date.slice(-2))+times.indexOf(p.time)
  return capacity[i]>=p.guests&&i!==seed%4&&i!==4+(seed+2)%4
}
function valid(p){
  if(!p||typeof p.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(p.date)||!timeOK(p,bounds()))return false
  return Number.isFinite(Date.parse(p.date))&&dayPlus(p.date,0)===p.date&&Number.isInteger(p.guests)&&p.guests>0&&p.guests<=6&&Number.isInteger(p.table)&&available(p.table,p)
}
let selected=-1, draft=null
function selection(){return {date:day.value,time:time.value,guests:Number(guests.value),table:selected}}
function slots(){
  const b=bounds(), prior=time.value
  day.min=b.min
  day.max=b.max
  const options=times.filter(v=>timeOK({date:day.value,time:v},b))
  time.innerHTML=options.map(v=>'<option>'+v+'</option>').join('')
  time.value=options.includes(prior)?prior:options.includes('19:00')?'19:00':options[0]||''
}
function drawTables(){
  const p=selection()
  for(const [section,start] of [['#terrace',0],['#room',4]]){
    $(section).innerHTML=capacity.slice(start,start+4).map((seats,n)=>{
      const i=n+start,free=timeOK(p,bounds())&&available(i,p)
      const label=zone(i)+t(', столик ',', table ')+(i+1)+t(', мест ', ', seats ')+seats
      return '<button type="button" class="s'+seats+'" title="'+label+'" aria-label="'+label+'" data-table="'+i+'" aria-pressed="'+(selected===i)+'" '+(free?'':'disabled')+'>'+(i+1)+'</button>'
    }).join('')
  }
  $('#choice').textContent=valid(p)?zone(selected)+t(' · Столик №',' · Table ')+(selected+1):time.value?t('Выберите столик на схеме','Choose a table on the plan'):t('Выберите доступную дату','Choose an available date')
  $('#review').disabled=!valid(p)
}
$('#hall').onclick=e=>{
  const b=e.target.closest('[data-table]')
  if(!b||b.disabled)return
  selected=Number(b.dataset.table)
  const focus=b===document.activeElement
  drawTables()
  if(focus)$('[data-table="'+selected+'"]').focus({preventScroll:true})
}
form.onchange=e=>{
  selected=-1
  if(e.target===day)slots()
  drawTables()
}
function savedPlan(){
  const plan=read('plan')
  return valid(plan)?{...plan,items:clampQuantities(plan.items)}:null
}
function edit(p){
  const b=bounds()
  $('#booking-name').textContent=t('Выбор столика','Find a table')
  $('#summary').hidden=true
  form.hidden=false
  day.value=valid(p)?p.date:b.min
  guests.value=valid(p)?String(p.guests):'2'
  time.innerHTML=''
  slots()
  if(valid(p))time.value=p.time
  selected=valid(p)?p.table:-1
  drawTables()
  booking.scrollTop=0
}
function openBooking(fromBasket){
  const old=savedPlan()
  if(old&&!fromBasket){draft=old;summary(true)}
  else edit(old)
  show(booking)
}
function rows(p){
  return [[t('Дата','Date'),calendar.format(new Date(p.date+'T12:00:00Z'))],
    [t('Время Сицилии','Sicily time'),p.time],[t('Гости','Guests'),p.guests],
    [zone(p.table),t('Столик №','Table ')+(p.table+1)],
    ...dishes.filter(d=>p.items[d.id]).map(d=>[d.name+' × '+p.items[d.id],money(d.price*p.items[d.id])]),
    [t('Итого за блюда','Menu total'),money(total(p.items))]]
}
function summary(done,stored=true){
  form.hidden=true
  $('#summary').hidden=false
  $('#booking-name').textContent=done?t('План ужина','Dinner plan'):t('Детали ужина','Dinner details')
  const note=done?(stored?t('План сохранён в этом браузере. Столик в ресторане не забронирован.','Saved in this browser. No real table has been booked.'):t('Браузер блокирует сохранение. Скачайте план сейчас.','Storage is unavailable. Download your plan now.')):
    savedPlan()?t('Этот план заменит предыдущий на вашем устройстве.','This will replace the previous plan on this device.'):t('Сохраните план на этом устройстве, чтобы вернуться к нему позже.','Save on this device to revisit your plan later.')
  $('#summary').innerHTML=rows(draft).map(([key,v])=>'<div class="plan-row"><span>'+key+'</span><strong>'+v+'</strong></div>').join('')+
    '<p class="note">'+note+'</p><div class="buttons"><button id="change" class="text-btn">'+icon('left')+t('Изменить','Edit')+'</button>'+
    (done?'<button id="download" class="pill dark">'+t('Скачать TXT','Download TXT')+icon('download')+'</button>':'<button id="save" class="pill dark">'+t('Сохранить план','Save plan')+icon('check')+'</button>')+'</div>'+
    (done?'<button id="clear-plan" class="text-btn">'+t('Удалить план','Delete plan')+'</button>':'')
  booking.scrollTop=0
}
form.onsubmit=e=>{
  e.preventDefault()
  const p=selection()
  if(!valid(p)){edit(null);return}
  draft={...p,items:basket.slice()}
  summary(false)
  $('#change').focus({preventScroll:true})
}
$('#summary').onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.id==='change'){edit(draft);day.focus({preventScroll:true})}
  if(b.id==='save'){
    if(!valid(draft)){edit(null);return}
    summary(true,persist('plan',draft))
    $('#download').focus({preventScroll:true})
  }
  if(b.id==='clear-plan'){
    if(!b.hasAttribute('data-confirm')){
      b.dataset.confirm='yes'
      b.textContent=t('Подтвердить удаление','Confirm deletion')
      return
    }
    persist('plan',null)
    draft=null
    edit(null)
  }
  if(b.id==='download'){
    const text=['SALINA',t('План ужина · Демо, без реального бронирования','Dinner plan · Demo only, no real booking'),'',...rows(draft).map(row=>row.join(' — '))].join('\n')
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}))
    a.download='Salina-'+draft.date+'.txt'
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(()=>URL.revokeObjectURL(a.href),10000)
  }
}
})()
