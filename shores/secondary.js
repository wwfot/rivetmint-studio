/* Shared navigation for estimators, individual service pages and the workspace.
 * The existing portal still owns its dialogs, selection and keyboard handling. */
(()=>{
  const $ = (selector,root=document)=>root.querySelector(selector)
  const bar=$('.rm-bar'), links=$('.rm-links'), side=$('.rm-side')
  if(!bar || !links || !side) return
  const ru=document.documentElement.lang==='ru'
  const t=(r,e)=>ru?r:e
  const url=stem=>stem+t('.html','-en.html')
  const catalog=url('catalog'), shop=url('shop'), desk=url('desk')
  const title=t('Каталог услуг','Service catalog'), store=t('Магазин','Shop')
  const path=location.pathname.split('/').pop().replace(/(-en)?\.html$/,'')
  const markCatalog=!!$('link[href^="v17/services.css"]')||['config','builder','packages','brief'].includes(path)
  const markShop=['plugin-tools','supply','supply-pro'].includes(path)
  const icon=d=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
  const arrow=icon('M4.6 19.4 19 5M5 5h14v14')
  const anchor=(href,label,arrowIcon=false)=>{
    const a=document.createElement('a')
    a.href=href
    a.textContent=label
    if(arrowIcon)a.insertAdjacentHTML('beforeend',arrow)
    return a
  }
  const offer=anchor(catalog,title),market=$('a[href="'+shop+'"]',links)
  const back=$('.service-page .breadcrumbs a[href*="minecraft"]')
  if(back)back.textContent='← Minecraft'
  const pluginShop=$('.service-page .breadcrumbs a[href="'+shop+'"]')
  if(pluginShop){
    pluginShop.setAttribute('aria-label',pluginShop.textContent.trim())
    pluginShop.firstChild.textContent=store
  }
  links.prepend(offer)
  links.setAttribute('aria-label',t('Основная навигация','Main navigation'))
  offer.className='sh-path'
  market?.classList.add('sh-path')
  if(markCatalog)offer.setAttribute('aria-current','location')
  if(markShop)market?.setAttribute('aria-current','location')
  const contact=$('[data-panel="contact"]',links)
  if(contact){
    contact.classList.add('sh-consult')
    contact.textContent=t('Обсудить проект','Start a project')
    contact.insertAdjacentHTML('beforeend',arrow)
    side.insertBefore(contact,$('.rm-menu',side))
  }
  const profile=$('.v8-user',side)
  if(profile)side.insertBefore(profile,$('.rm-menu',side))
  const dock=$('.v8-dock')
  if(dock){
    const original=$('button[data-panel="explore"]',dock)
    if(original){
      const item=anchor(catalog,t('Каталог','Services'))
      item.setAttribute('aria-label',title)
      const glyph=$('svg',original)
      if(glyph)item.prepend(glyph)
      if(markCatalog&&!['config','builder'].includes(path))item.setAttribute('aria-current','location')
      original.replaceWith(item)
    }
    if(markShop)$('a[href="'+shop+'"]',dock)?.setAttribute('aria-current','location')
  }
  const foot=$('.rm-foot')
  if(foot){
    const groups=foot.children
    const storeLink=$('a[href="'+shop+'"]',foot)||anchor(shop,store)
    storeLink.textContent=store
    const services=groups[1],projects=groups[2],about=groups[3]
    if(services){
      $('b',services)?.after(anchor(catalog,title),storeLink)
      $('a[href="'+url('minecraft')+'"]',services)?.after(
        anchor(catalog+'#roblox','Roblox'),
        anchor(catalog+'#games',t('Разработка игр','Game development')))
      $('a[href="'+url('business')+'"]',services)?.after(
        anchor(catalog+'#auto',t('Автоматизация','Automation')))
    }
    if(projects){
      $('b',projects)?.after(anchor(catalog+'#project',t('Черновик проекта','Project draft')))
      projects.append(anchor(desk+'#orders',t('Заявки и поддержка','Requests and support')))
    }
    if(about){
      $('b',about)?.after(anchor(url('studio'),t('О студии','About us')))
      about.append(anchor(url('legal'),t('Реквизиты и документы','Business details and documents')),anchor(url('offer'),t('Публичная оферта','Public offer')),anchor(url('data'),t('Конфиденциальность','Privacy policy')))
      $('button[data-panel="map"]',about)?.before(
        anchor(desk+'#purchases',t('Покупки и лицензии','Purchases and licenses')))
    }
  }

  // Shared workspace pages should enter the same catalog as the main header.
  const project=catalog+'#project'
  const cart=dock?.querySelector('a:has([data-ncart])')
  if(cart)cart.href=project
  const wizard=catalog+'?build=1'
  const linksTo={search:catalog+'?list=1',explore:catalog,guide:wizard,project,contact:project}
  const action=button=>{
    const route=button.dataset.panel
    if(!Object.hasOwn(linksTo,route))return ''
    return linksTo[route]
  }
  function destination(a){
    if(a.hasAttribute('download')||!a.hasAttribute('href'))return ''
    const u=new URL(a.href,location.href)
    if(u.origin!==location.origin)return ''
    return window.shoreRoute(u)
  }
  for(const a of document.querySelectorAll('a[href]')){
    const next=destination(a)
    if(next)a.href=next
  }
  for(const b of document.querySelectorAll('button[data-panel]')){
    if(action(b)){
      b.removeAttribute('aria-haspopup')
      b.removeAttribute('aria-expanded')
    }
  }
  document.addEventListener('click',e=>{
    if(e.defaultPrevented)return
    const a=e.target.closest('a[href]')
    if(a){
      const next=destination(a)
      if(next)a.href=next
      return
    }
    const b=e.target.closest('button[data-panel]')
    const next=b&&action(b)
    if(!next)return
    e.preventDefault()
    e.stopPropagation()
    location.assign(next)
  },true)
})()
