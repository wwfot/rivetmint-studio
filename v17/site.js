(() => {
  const ru=document.documentElement.lang==='ru'
  const t=(r,e)=>ru?r:e
  const path=location.pathname.split('/').pop() || (ru?'index.html':'en.html')
  const name=path.replace(/(-en)?\.html$/,'')
  const service=document.querySelector('link[href="v17/services.css"]')
  const section=service?'explore':({supply:'shop','supply-pro':'shop',builder:'config',team:'studio'})[name]||name
  for (const link of document.querySelectorAll('.rm-links > *, .v8-dock > *, .rm-side a, .rm-foot a')){
    const dest=link.getAttribute('href')
    if(dest===path) link.setAttribute('aria-current','page')
    if(link.dataset.panel===section || dest?.replace(/(-en)?\.html$/,'')===section) link.classList.add('here17')
  }
  for(const button of document.querySelectorAll('.rm-bar [data-panel],.v8-dock button[data-panel]')){
    button.setAttribute('aria-haspopup','dialog')
    button.setAttribute('aria-controls','rm-panel')
  }
  document.querySelector('.rm-side [data-panel=search]')?.setAttribute('aria-label',t('Поиск по сайту','Search the site'))
  const foot=document.querySelector('.rm-foot > div:first-child')
  if(foot){
    const top=document.createElement('button')
    top.className='up17'
    top.textContent=t('Наверх ↑','Back to top ↑')
    top.onclick=()=>{
      document.querySelector('.rm-bar .rm-logo')?.focus({preventScroll:true})
      window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
    }
    foot.append(top)
  }
  const studio=document.querySelector('#hero-model')?.parentElement
  if(studio?.id==='home'){
    const jump=document.createElement('nav')
    jump.className='jump17'
    jump.setAttribute('aria-label',t('О студии','About the studio'))
    for(const [id,title] of [['approach',t('Подход','Approach')],['expertise',t('Услуги','Services')],['process',t('Процесс','Process')]]){
      const a=document.createElement('a')
      a.href='#'+id
      a.textContent=title+' ↓'
      jump.append(a)
    }
    studio.after(jump)
  }
})()
