(()=>{
 const ru=document.documentElement.lang==='ru',t=(a,b)=>ru?a:b
 const key='rm.architect.v1',P=window.RMPortal
 const desk=(ru?'desk':'desk-en')+'.html#plans'
 const home=ru?'index.html':'en.html'
 function load(){
  const data=JSON.parse(localStorage.getItem(key)||'[]')
  if(!Array.isArray(data))throw Error('Storage')
  return data
 }
 function save(plan){
  const plans=load()
  if(plans.length>=40)throw Error('Limit')
  const item={...plan,id:crypto.randomUUID(),date:Date.now()}
  localStorage.setItem(key,JSON.stringify([item,...plans]))
  return item
 }
 window.rmPlans={load,save,desk}
 const dash=document.querySelector('#dashboard')
 if(!dash)return
 const panel=document.createElement('section')
 panel.id='plans'
 panel.innerHTML=`
 <div class="pl-head"><div><small>RivetMint Architect</small><h2>${t('Мои черновики','My drafts')}</h2></div>
 <a class="rm-primary" href="${home}#architect">+ ${t('Новый расчёт','New estimate')}</a></div>
 <p>${t('До 40 вариантов в этом браузере. Скачайте ТЗ, если хотите сохранить его на другом устройстве.','Keep up to 40 versions in this browser. Download the spec to keep it on another device.')}</p>
 <div class="pl-list"></div><div class="pl-compare" aria-live="polite"></div><output role="status"></output>`
 const list=panel.querySelector('.pl-list'),compare=panel.querySelector('.pl-compare'),out=panel.querySelector('output')
 let plans=[],pair=[]
 const fail=()=>out.textContent=t('Нет доступа к хранилищу браузера.','Browser storage unavailable.')
 function node(parent,tag,value,cls){
  const el=document.createElement(tag);el.textContent=value
  if(cls)el.className=cls
  parent.append(el);return el
 }
 function diff(){
  compare.replaceChildren()
  if(!pair.length)return
  if(pair.length===1){node(compare,'p',t('Выберите второй черновик для сравнения.','Choose another draft to compare.'));return}
  const [a,b]=pair.map(id=>plans.find(p=>p.id===id))
  const common=a.ids.filter(k=>b.ids.includes(k))
  const titles=ids=>P.codes(ids).map(s=>s.title).join(', ')||'—'
  const gap=unit=>Math.abs(a[unit]-b[unit]).toLocaleString(ru?'ru':'en')
  node(compare,'h3',t('Разница в цене','Price difference')+' · '+gap('rub')+' ₽ / '+gap('eur')+' €')
  node(compare,'p',t('Общее','Shared')+' — '+titles(common))
  for(const plan of [a,b])node(compare,'p',t('Только в «','Only in “')+plan.name+t('» — ','” — ')+titles(plan.ids.filter(k=>!common.includes(k))))
 }
 function render(){
  try{plans=load()}catch{fail();return}
  pair=pair.filter(id=>plans.some(p=>p.id===id))
  list.replaceChildren()
  if(!plans.length){
   const empty=node(list,'div','','pl-empty')
   const img=node(empty,'img','');img.src='v10/studio.webp';img.alt=''
   const info=node(empty,'div','')
   node(info,'b',t('Сравните два варианта запуска','Compare two launch plans'))
   node(info,'p',t('Сохраните в Architect первый этап и полную версию. Здесь увидите разницу в цене и составе работ.','Save a first stage and a full plan in Architect to compare pricing and scope here.'))
  }
  for(const p of plans){
   const row=node(list,'article','')
   const img=node(row,'img','');img.src=p.group==='mc'?'v10/mc.webp':'v10/biz.webp';img.alt=''
   const desc=node(row,'div','','pl-desc')
   node(desc,'small',(p.group==='mc'?'Minecraft':t('Бизнес','Business'))+' · '+new Date(p.date).toLocaleDateString(ru?'ru':'en-GB'))
   node(desc,'h3',p.name)
   node(desc,'p',P.codes(p.ids).map(s=>s.title).join(' · '))
   node(row,'strong',t('от ','from ')+p.rub.toLocaleString('ru')+' ₽ / '+p.eur+' €')
   const actions=node(row,'div','','pl-actions')
   const edit=node(actions,'a',t('Продолжить →','Continue →'));edit.href=home+'#plan-'+encodeURIComponent(p.id)
   const cmp=node(actions,'button',t('Сравнить','Compare'))
   cmp.setAttribute('aria-pressed',String(pair.includes(p.id)))
   cmp.onclick=()=>{
    if(pair.includes(p.id))pair=pair.filter(id=>id!==p.id)
    else pair=[...pair.slice(-1),p.id]
    list.querySelectorAll('[aria-pressed]').forEach((el,i)=>el.setAttribute('aria-pressed',String(pair.includes(plans[i].id))))
    diff()
    if(pair.length===2)compare.scrollIntoView({block:'center'})
   }
   node(actions,'button',t('↓ ТЗ','↓ Spec')).onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob(['\ufeff',p.name+'\n\n'+p.doc],{type:'text/plain;charset=utf-8'}))
    a.download='RivetMint-'+p.id.slice(0,8)+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
   }
   node(actions,'button',t('Удалить','Delete')).onclick=()=>{
    if(!confirm(t('Удалить черновик «','Delete draft “')+p.name+t('»?','”?')))return
    try{localStorage.setItem(key,JSON.stringify(load().filter(v=>v.id!==p.id)));render()}catch{fail()}
   }
  }
  diff()
 }
 function attach(){
  const header=dash.querySelector('.v8-head')
  if(!header||dash.contains(panel))return
  header.after(panel)
  const link=document.createElement('a');link.href='#plans';link.textContent=t('Черновики ↓','Drafts ↓')
  header.querySelector('nav')?.prepend(link)
 }
 render();attach()
 window.addEventListener('rm:drafts',render)
 new MutationObserver(attach).observe(dash,{childList:true})
 window.addEventListener('storage',e=>{if(!e.key||e.key===key)render()})
 window.addEventListener('pageshow',e=>{if(e.persisted)render()})
 if(location.hash==='#plans')requestAnimationFrame(()=>panel.scrollIntoView())
})()
