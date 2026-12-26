(()=>{
 const ru=document.documentElement.lang==='ru'
 const t=(a,b)=>ru?a:b
 for(const btn of document.querySelectorAll('[data-release]')){
  btn.addEventListener('click',()=>window.rmReleases(btn.dataset.release))
 }
 const pro=document.querySelector('.pro-enquiry')
 if(pro){
  const out=document.createElement('p')
  out.role='status'
  pro.parentElement.after(out)
  pro.onclick=()=>window.rmReview(t('Хочу получить MintSupply Pro для Minecraft 1.21.4. Подскажите стоимость, условия лицензии и как получить сборку.','I would like MintSupply Pro for Minecraft 1.21.4. Please confirm the price, licensing terms and delivery.'),msg=>out.textContent=msg)
 }
 const version=document.querySelector('#mc-version')
 if(!version)return
 const desc=document.querySelector('.market-desc')
 const intro=desc.textContent
 const tools=document.querySelector('.edition-tools')
 const update=()=>{
  const supply=version.value==='1.21.4',legacy=version.value==='1.20.4'
  desc.textContent=supply?t('Paper или Purpur · Java 21 · Vault и плагин экономики.','Paper or Purpur · Java 21 · Vault and an economy provider.'):legacy?t('Paper или Spigot · Java 17+. Соберите до трёх плагинов в один ZIP.','Paper or Spigot · Java 17+. Bundle up to three plugins in one ZIP.'):intro
  const hide=![...document.querySelectorAll('.ms-banner')].some(a=>!a.hidden)
  if(tools.hidden!==hide)tools.hidden=hide
  if(hide)tools.querySelector('details').open=false
 }
 new MutationObserver(update).observe(document.querySelector('.shop'),{attributes:true,attributeFilter:['hidden'],subtree:true})
 version.addEventListener('change',update)
 document.querySelector('#reset-shop').addEventListener('click',update)
 update()
})()
;(()=>{
 const button=document.querySelector('[data-release=supply]')
 if(!button)return
 let version
 try{version=localStorage.getItem('rm.supply.installed')}catch{}
 if(!version)return
 fetch('shop/releases.json').then(r=>r.json()).then(({supply})=>{
  if(version===localStorage.getItem('rm.supply.installed')&&supply.slice(1).some(r=>r.version===version)){
   button.dataset.update=(document.documentElement.lang==='ru'?'Доступна ':'Available ')+supply[0].version
  }
 }).catch(()=>{})
})()
