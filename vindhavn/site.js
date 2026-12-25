(()=>{
'use strict'
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const t=(ru,en)=>document.documentElement.lang==='ru'?ru:en
const icon=name=>'<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-'+name+'"/></svg>'
const islands=[
  [0,0,t('Порт','Port'),
   t('С вершины маяка видны все четыре пролива. Спуститесь к пристани за лодкой и сверьте курс по красным флажкам.','From the lighthouse you can see all four straits. Pick up a boat at the pier and check your heading against the red pennants.'),
   t('Лодки и карты','Boats and charts')],
  [-960,-768,t('Тайга','Taiga'),
   t('За водяным колесом лесопилки начинается еловый лес. Здесь заготавливают древесину для кораблей и строят первые дома.','A spruce forest stretches past the sawmill wheel. Gather timber here for ships and your first home.'),
   t('Ель и саженцы','Spruce and saplings')],
  [-896,832,t('Равнины','Plains'),
   t('Под крыльями старой мельницы шумит рынок. Привезите брёвна из Хвойной бухты и обменяйте их на провизию для команды.','A busy market sits below the windmill. Trade logs from Pine Cove for provisions for your crew.'),
   t('Пшеница и мёд','Wheat and honey')],
  [960,-800,t('Мёрзлые пики','Frozen peaks'),
   t('Башня отмечает вход в ледниковую долину. Возьмите кожаные ботинки, чтобы не провалиться в рыхлый снег.','The watchtower marks the entrance to a glacial valley. Wear leather boots to cross the powder snow.'),
   t('Синий лёд и снег','Blue ice and snow')],
  [960,864,t('Базальтовые скалы','Basalt cliffs'),
   t('Река лавы разделяет руины и кузню. Причаливайте со стороны каменной арки и захватите ведро воды для спуска в шахту.','A lava flow divides the ruins from the forge. Land by the stone arch and pack a water bucket for the mine.'),
   t('Железо и обсидиан','Iron and obsidian')]
]
const presets=[[0,1,2],[4,3,0],[0,2,1,3,4]]
const pins=all('[data-island]'), name=i=>pins[i].title
const get=k=>{try{return localStorage.getItem('vindhavn.'+k)}catch{return null}}
const store=(k,v)=>{try{localStorage.setItem('vindhavn.'+k,v);return true}catch{return false}}
const parse=s=>{
  if(!s||!/^[0-4](-[0-4]){0,4}$/.test(s))return null
  const ids=s.split('-').map(Number)
  return new Set(ids).size===ids.length?ids:null
}
const shared=parse(new URL(location.href).searchParams.get('route'))
let saved=parse(get('route'))||[], route=shared||saved.slice(), selected=route[0]??0
let visiting=!!shared&&String(saved)!==String(shared), preview=null
const plan=$('#plan'), lang=$('#language')
function syncLanguage(){
  const url=new URL(lang.href)
  url.hash=location.hash
  url.search=visiting?'?route='+route.join('-'):''
  lang.href=url.href
}
syncLanguage()
addEventListener('hashchange',syncLanguage)
function light(night){
  if(night&&!$('#evening').hasAttribute('src'))$('#evening').src='vindhavn/night.webp'
  document.body.classList.toggle('night',night)
  $('#light').setAttribute('aria-pressed',String(night))
}
light(get('light')==='night')
$('#light').onclick=()=>{
  const night=!document.body.classList.contains('night')
  light(night)
  store('light',night?'night':'day')
}
$('#evening').onerror=()=>{light(false);$('#evening').removeAttribute('src')}
function menu(open){
  $('#nav').classList.toggle('open',open)
  $('#menu').setAttribute('aria-expanded',String(open))
}
$('#menu').onclick=e=>{
  const open=!$('#nav').classList.contains('open')
  menu(open)
  if(open&&e.detail===0)$('#nav a').focus()
}
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('#nav').classList.contains('open')){
    menu(false)
    $('#menu').focus()
  }
})
$('header').addEventListener('focusout',e=>{if(!$('header').contains(e.relatedTarget))menu(false)})
for(const modal of all('dialog')){
  modal.addEventListener('click',e=>{
    if(e.target.closest('[data-close]'))modal.close()
    if(e.target===modal){
      const r=modal.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
    }
  })
}
$('#about').onclick=()=>$('#intro').showModal()
function draw(){
  pins.forEach((pin,i)=>{
    pin.setAttribute('aria-pressed',String(i===selected))
    pin.classList.toggle('in',route.includes(i))
    pin.setAttribute('aria-label',name(i)+(route.includes(i)?t(', остановка ',', stop ')+(route.indexOf(i)+1):''))
  })
  const [x,z,biome,story,supply]=islands[selected]
  $('#biome').textContent='0'+(selected+1)+'   /   '+biome
  $('#island').textContent=name(selected)
  $('#coords').textContent='X '+x+'   ·   Z '+z
  $('#story').textContent=story
  $('#supply').textContent=supply
  const has=route.includes(selected)
  $('#add').setAttribute('aria-pressed',String(has))
  $('#add').innerHTML=has?icon('check')+t('Убрать из маршрута','Remove stop'):icon('plus')+t('Добавить в маршрут','Add to route')
  $('#edit span').textContent=(visiting?t('Маршрут по ссылке','Shared route'):t('Мой маршрут','My route'))+' · '+route.length+'/5'
  $('#route b').hidden=!route.length
  $('#route b').textContent=route.length
  $('#path polyline').setAttribute('points',route.map(i=>[parseFloat(pins[i].style.left)*15.36,parseFloat(pins[i].style.top)*10.24].join(',')).join(' '))
}
pins.forEach((pin,i)=>pin.onclick=()=>{selected=i;draw()})
$('#beacon').onclick=()=>{selected=0;draw()}
function commit(next){
  route=next
  if(visiting){
    const u=new URL(location.href)
    if(route.length)u.searchParams.set('route',route.join('-'))
    else u.searchParams.delete('route')
    history.replaceState(null,'',u)
  }else{
    saved=next.slice()
    store('route',route.join('-'))
    if(location.search)history.replaceState(null,'',location.pathname+location.hash)
  }
  syncLanguage()
  draw()
}
$('#add').onclick=()=>commit(route.includes(selected)?route.filter(i=>i!==selected):route.concat(selected))
function distance(ids){
  let blocks=0
  for(let n=1;n<ids.length;n++){
    const [x,z]=islands[ids[n-1]], [x2,z2]=islands[ids[n]]
    blocks+=Math.hypot(x2-x,z2-z)
  }
  return Math.round(blocks).toLocaleString(t('ru-RU','en-US'))
}
function renderPlan(){
  const ids=preview??route
  $('#output').hidden=true
  $('#link').value=''
  $('#plan-title').textContent=preview?t('Готовый маршрут','Suggested route'):visiting?t('Маршрут по ссылке','Shared route'):t('Мой маршрут','My route')
  $('#summary').textContent=ids.length>1?t('По прямой между остановками ≈ ','Straight-line distance ≈ ')+distance(ids)+t(' блоков',' blocks'):
    ids.length?t('Выберите ещё один остров, чтобы узнать расстояние.','Choose a second island to measure distance.'):
    t('Выберите остров на карте и добавьте его в маршрут.','Select an island on the map and add it to your route.')
  $('#plan ol').innerHTML=ids.map((i,n)=>{
    const control=(key,label,code,disabled=false)=>'<button data-'+key+'="'+n+'" aria-label="'+label+' · '+name(i)+'" '+(disabled?'disabled':'')+'>'+icon(code)+'</button>'
    return '<li><span>'+name(i)+'</span>'+(preview?'':control('up',t('Выше','Move up'),'up',n===0)+control('down',t('Ниже','Move down'),'down',n===ids.length-1)+control('remove',t('Удалить','Remove'),'x'))+'</li>'
  }).join('')
  const replace=!!(preview||visiting)
  $('#change').textContent=replace&&saved.length?t('Ваш маршрут сохранён отдельно. При замене прежний список остановок будет удалён.','Your own route is still saved. Replacing it will clear your previous stops.'):!replace&&ids.length&&get('route')!==ids.join('-')?t('Хранилище недоступно. Сохраните ссылку перед выходом.','Storage is unavailable. Save the link before leaving.'):''
  const use=replace&&ids.length?'<button id="use" class="gold">'+t(saved.length?'Заменить мой маршрут':'Сохранить маршрут',saved.length?'Replace my route':'Save route')+'</button>':''
  const back=visiting&&!preview?'<button id="restore">'+t('Вернуться к своему','Back to my route')+'</button>':''
  const share=ids.length?'<button id="share" class="'+(replace?'':'gold')+'">'+icon('share')+t('Поделиться','Share')+'</button>':''
  $('#manage').innerHTML=use+share+back+(!preview?'<a href="#map" data-close>'+icon('map')+t('К карте','View map')+'</a>':'')
}
function openPlan(ids=null){
  preview=ids
  renderPlan()
  plan.showModal()
  plan.scrollTop=0
}
$('#route').onclick=$('#edit').onclick=()=>openPlan()
all('[data-trip]').forEach((btn,i)=>btn.onclick=()=>openPlan(presets[i]))
$('#plan ol').onclick=e=>{
  const btn=e.target.closest('button')
  if(!btn||preview||btn.disabled)return
  const item=btn.closest('li'), n=[...item.parentNode.children].indexOf(item)
  const next=route.slice()
  const step='up' in btn.dataset?-1:1
  if('remove' in btn.dataset)next.splice(n,1)
  else [next[n],next[n+step]]=[next[n+step],next[n]]
  commit(next)
  renderPlan()
  const focus='remove' in btn.dataset?Math.min(n,next.length-1):n+step
  const row=all('#plan li')[focus]
  const target=row?.querySelector('[data-'+Object.keys(btn.dataset)[0]+']:enabled')||row?.querySelector('button:enabled')||$('#manage a')
  target?.focus({preventScroll:true})
}
$('#manage').onclick=async e=>{
  const btn=e.target.closest('button')
  if(!btn)return
  if(btn.id==='share'){
    const url=new URL(location.href)
    url.search=''
    url.searchParams.set('route',(preview??route).join('-'))
    url.hash='map'
    const field=$('#link')
    field.value=url.href
    $('#output').hidden=false
    const hint=$('#output p')
    hint.textContent=t('Скопируйте ссылку.','Copy the link.')
    try{
      await navigator.clipboard.writeText(url.href)
      hint.textContent=t('Ссылка скопирована.','Link copied.')
    }catch{field.focus();field.select()}
    plan.scrollTop=plan.scrollHeight
    return
  }
  const next=btn.id==='restore'?saved.slice():(preview??route).slice()
  visiting=false
  selected=next[0]??0
  commit(next)
  plan.close()
  location.hash='map'
  $('#map').scrollIntoView()
  pins[selected].focus({preventScroll:true})
}
draw()
})()
