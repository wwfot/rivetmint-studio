(()=>{
 const dash=document.querySelector('#dashboard')
 const ru=document.documentElement.lang==='ru'
 const account=document.createElement('section')
 account.id='account'
 account.className='v8-block'
 const purchases=document.createElement('section')
 purchases.id='purchases'
 purchases.className='v8-block'
 const sections={
  account:['Профиль','Profile','M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0'],
  purchases:['Покупки','Purchases','M4 5h16v16H4z M8 4v4a4 4 0 0 0 8 0V4'],
  estimate:['Смета','Estimate','M5 3h14v18H5z M9 8h6M9 12h6M9 16h3'],
  orders:['Заявки','Requests','M3 4h18v13H9l-6 4z M7 9h10M7 13h6'],
  plans:['Черновики','Drafts','M2 5h8l2 3h10v12H2z M2 10h20'],
  history:['История','History','M3 12a9 9 0 1 0 3-7L3 8M3 3v5h5M12 7v5l4 2'],
  saved:['Избранное','Saved','M6 3h12v18l-6-4-6 4z'],
  compare:['Сравнение','Compare','M2 5h8v14H2zM14 5h8v14h-8z']
 }
 function render(){
  if(!purchases.isConnected)dash.append(purchases)
  if(!account.isConnected)dash.append(account)
  const nav=dash.querySelector('.v8-head nav')
  if(!nav)return
  const hash=location.hash.slice(1)
  const active=Object.hasOwn(sections,hash)?hash:new URLSearchParams(location.search).has('operator')?'orders':'estimate'
  if(!nav.dataset.ready){
   nav.dataset.ready='1'
   nav.setAttribute('aria-label',ru?'Разделы проекта':'Project sections')
   nav.innerHTML=Object.entries(sections).map(([id,labels])=>`<a href="#${id}"><svg width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24"><path d="${labels[2]}"/></svg>${labels[ru?0:1]}</a>`).join('')
  }
  for(const a of nav.children){
   const tab=a.dataset.tab||a.hash.slice(1)
   a.dataset.tab=tab
   const catalog=document.documentElement.lang==='ru'?'catalog.html':'catalog-en.html'
   if(tab==='saved')a.href=catalog+'?saved=1&list=1'
   if(tab==='compare')a.href=catalog+'?list=1&compare=1'
   if(tab==='estimate')a.href=['mc','biz'].some(g=>window.RM8?.configured(g))?'#estimate':catalog+'#project'
   const el=document.getElementById(tab)
   if(!el)continue
   el.hidden=el.id!==active
   if(el.hidden)a.removeAttribute('aria-current')
   else a.setAttribute('aria-current','page')
  }
 }
 render()
 new MutationObserver(render).observe(dash,{childList:true})
 addEventListener('hashchange',()=>{render();window.scrollTo({top:0,behavior:'instant'})})
 addEventListener("load",()=>{if(location.hash)requestAnimationFrame(()=>scrollTo({top:0,behavior:"instant"}))},{once:true})
})()
