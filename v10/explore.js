/* Reuse the portal's live links, commands, prices, keyboard focus and contact flow. */
(() => {
  const api = window.RMPortal
  if (!api) return
  const {panel, items} = api
  const en = document.documentElement.lang === 'en'
  const t = (ru, eng) => en ? eng : ru
  function enhance() {
    const body = panel.querySelector('.rm-body')
    if (!panel.open || api.view !== 'explore' || !body || body.classList.contains('xp10')) return
    const routes = [...body.querySelectorAll('.rm-map .rm-options a')]
    const lists = body.querySelectorAll('.v8-fast > div')
    const actions = body.querySelector('.rm-actions')
    const shortcuts = body.querySelector(':scope > .rm-options')
    if (routes.length !== 2 || lists.length !== 2 || !actions || !shortcuts) return

    const tools = document.createElement('div')
    tools.className = 'xp10-tools'
    const search = actions.querySelector('[data-panel="search"]')
    const guide = actions.querySelector('[data-panel="guide"]')
    tools.append(search, guide)
    search.querySelector('svg').innerHTML = '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>'
    search.prepend(search.querySelector('svg'))

    const grid = document.createElement('div')
    grid.className = 'xp10-grid'
    routes.forEach((routeLink, i) => {
      const group = i === 0 ? 'mc' : 'biz'
      const offers = items.filter(o => o.group === group)
      const list = lists[i]
      const title = routeLink.textContent
      const count = document.createElement('small')
      count.setAttribute('aria-hidden', 'true')
      count.textContent = t('Все услуги', 'All services') + ' · ' + offers.length
      routeLink.className = 'xp10-hero'
      const name = document.createElement('strong')
      name.textContent = title
      routeLink.firstChild.replaceWith(name)
      routeLink.prepend(count)
      if (!i) shortcuts.prepend(list.querySelector('a[href^="shop"]'))
      for (const link of list.querySelectorAll('a')) {
        const offer = offers.find(o => o.href === link.getAttribute('href'))
        if (!offer) continue
        const tag = document.createElement('span')
        tag.textContent = api.price([offer])
        link.querySelector('svg').replaceWith(tag)
      }
      const estimate = list.lastElementChild
      estimate.className = 'xp10-plan'
      estimate.setAttribute('aria-label', estimate.textContent.trim() + ' · ' + title)
      list.prepend(routeLink)
      list.setAttribute('role','group')
      list.setAttribute('aria-label',title)
      grid.append(list)
    })

    const packs = actions.querySelector('a[href^="packages"]') || document.querySelector('.rm-links a[href^="packages"]')?.cloneNode(true)
    if (packs) {
      if (!packs.querySelector('svg')) packs.append(guide.querySelector('svg').cloneNode(true))
      shortcuts.append(packs)
    }
    shortcuts.append(...actions.children)
    shortcuts.className = 'xp10-links'
    body.classList.add('xp10')
    body.replaceChildren(tools, grid, shortcuts)
  }
  new MutationObserver(enhance).observe(panel, {childList:true})
})()
