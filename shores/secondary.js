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
      $('button[data-panel="map"]',about)?.before(
        anchor(desk+'#purchases',t('Покупки и лицензии','Purchases and licenses')))
    }
  }

  const portal=$('#rm-panel')
  if(!portal)return
  const row=(items)=>{
    const el=document.createElement('div')
    el.className='sh-choices'
    for(const [href,label] of items)el.append(anchor(href,label,true))
    return el
  }
  const pair=()=>row([[catalog,title],[shop,store]])
  const projectUrl=catalog+'#project'
  const projectLabel=t('Черновик проекта','Project draft')
  // The original estimator manages Minecraft and business items. Additional
  // services and bundles are priced in the catalog, not in this estimate.
  const estimate=$('.rm-project',side)
  const hasExtras=()=>{
    try{
      const list=JSON.parse(localStorage.getItem('rm.catalog.v21')||'[]')
      return Array.isArray(list)&&list.some(id=>/^(games|roblox|auto):/.test(id))
    }catch{return false}
  }
  function projectState(){
    const active=hasExtras()
    estimate?.toggleAttribute('data-extra',active)
    if(active)estimate?.setAttribute('aria-description',t('В проекте есть услуги из общего каталога','Your project includes additional catalog services'))
    else estimate?.removeAttribute('aria-description')
    const body=$('[data-view="project"][open] .rm-body',document)
    if(!body)return
    $('.sh-project',body)?.remove()
    const choices=row([[projectUrl,active?t('Весь проект','Full project'):projectLabel],[catalog,title]])
    choices.classList.add('sh-project')
    if(active){
      const note=document.createElement('p')
      note.textContent=t('Здесь учтены только услуги для Minecraft и бизнеса. Откройте весь проект, чтобы увидеть остальные.',
        'This estimate covers Minecraft and business only. Open the full project for your other services.')
      choices.append(note)
      body.prepend(choices)
    }else body.append(choices)
  }
  projectState()
  addEventListener('pageshow',projectState)
  addEventListener('storage',e=>{if(!e.key||e.key==='rm.catalog.v21')projectState()})
  function map(nav){
    const routes=$('.rm-options',nav),primary=pair()
    $('.rm-toolbar',nav)?.after(primary)
    const tools=$('.menu17',nav)
    if(!tools)return
    // Keep direct paths to the detailed Minecraft and business directories.
    if(routes){
      tools.prepend(...routes.querySelectorAll('a'))
      routes.remove()
    }
    const picker=document.createElement('button')
    picker.type='button'
    picker.dataset.panel='explore'
    picker.setAttribute('aria-haspopup','dialog')
    picker.innerHTML=t('Услуги и цены','Services & prices')+arrow
    $('a[href="'+shop+'"]',tools)?.replaceWith(picker)
    $('.user17',nav)?.append(anchor(projectUrl,projectLabel,true),
      anchor(desk+'#purchases',t('Покупки и лицензии','Purchases & licenses'),true))
  }

  // Suggest direct catalog routes only for unconstrained searches. Never
  // inject links without prices into filtered or budget-limited results.
  const routes=[
    [catalog,title,/каталог|catalog|услуги|services/],
    [catalog+'#roblox','Roblox',/робл|roblox|плейс|luau|clothing|одежд|аксессуар|avatar|аватар|layered/],
    [catalog+'#games',t('Разработка игр','Game development'),/игр[уыа]?($|\s)|game[s ]?|прототип|prototype|плейтест/],
    [catalog+'#auto',t('Автоматизация','Automation'),/автоматизац|парсер|парсинг|чекер|скрап|интеграц|ссылок|остатк|automati|pars(er|ing)|checker|monitor|scrap|mini app/],
    [catalog+'#auto/auto:funpay',t('Помощник для FunPay','FunPay seller assistant'),/fun\s*pay|фан\s*п[еэ]й/],
    [url('brief'),t('Подбор услуг','Project brief'),/бриф|brief/],
    [desk+'#purchases',t('Покупки и лицензии','Purchases and licenses'),/лиценз|покупк|licen[cs]|purchase/]
  ]
  let resultsWatch
  function enhanceGuide(body){
    const guide=$('#rm-guide',body)
    if(!guide)return
    const more=()=>{
      const options=$('.rm-options',guide)
      if(!options||$('[data-prev]',guide)||$('a',options))return
      options.append(anchor(catalog+'#roblox','Roblox',true),
        anchor(catalog+'#games',t('Разработка игр','Game development'),true),
        anchor(catalog+'#auto',t('Автоматизация','Automation'),true))
    }
    resultsWatch=new MutationObserver(more)
    resultsWatch.observe(guide,{childList:true})
    more()
  }
  function enhanceSearch(body){
    const query=$('#rm-q',body),results=$('#rm-results',body)
    if(!query||!results)return
    const suggest=()=>{
      if($('#rm-budget',body)?.value||!$('[data-branch=""][aria-pressed="true"]',body))return
      const value=query.value.trim().toLowerCase()
      if(value.length<2)return
      const found=routes.filter(([href,,pattern])=>pattern.test(value)&&!$('a[href="'+href+'"]',results))
      if(!found.length)return
      resultsWatch.disconnect()
      $(':scope > p:only-child',results)?.remove()
      const extra=found.map(([href,label])=>{
        const el=document.createElement('div')
        el.className='rm-row'
        const link=anchor(href,'',true)
        const content=document.createElement('span')
        const note=document.createElement('small')
        const target=document.createElement('b')
        note.textContent=href.startsWith(catalog)?title:'RivetMint'
        target.textContent=label
        content.append(note,target);link.prepend(content);el.append(link)
        return el
      })
      results.prepend(...extra)
      const count=$('#rm-count',body)
      if(count)count.textContent=t('Найдено ','Results ')+results.querySelectorAll('.rm-row').length
      resultsWatch.observe(results,{childList:true})
    }
    resultsWatch=new MutationObserver(suggest)
    resultsWatch.observe(results,{childList:true})
    suggest()
  }
  const enhance=()=>{
    resultsWatch?.disconnect()
    const body=$('.rm-body',portal)
    if(!portal.open||!body||body.hasAttribute('data-shores'))return
    body.setAttribute('data-shores','')
    switch(portal.dataset.view){
      case 'map':map($('.rm-map',body));break
      case 'explore':body.prepend(pair());break
      case 'search':enhanceSearch(body);break
      case 'guide':enhanceGuide(body);break
      case 'contact':{
        const actions=$('.rm-actions',body)
        if(actions)actions.prepend(anchor(projectUrl,t('Составить бриф','Write a brief'),true))
        break
      }
      case 'project':projectState();break
    }
  }
  new MutationObserver(enhance).observe(portal,{childList:true,attributes:true,attributeFilter:['open']})
  enhance()
})()
