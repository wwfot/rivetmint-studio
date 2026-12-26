// Home estimate uses the same service IDs, currency and configured totals as My Project.
(() => {
  'use strict'
  const root = document.querySelector('#quick10')
  const portal = window.RMPortal
  if (!root || !portal || !window.rmStore) return

  const t = (ru, en) => document.documentElement.lang === 'ru' ? ru : en
  const suffix = t('.html', '-en.html')
  const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" width="18" height="18"><path d="M5 19 19 5M5 5h14v14"/></svg>'
  const labels = {mc: 'Minecraft', biz: t('Бизнес', 'Business')}
  const groups = {
    mc: {
      ids: ['plugins-custom', 'packs', 'design', 'launchers', 'video'],
      catalog: 'minecraft',
      links: [
        ['minecraft-launch', t('Запуск сервера Minecraft', 'Minecraft server launch')],
        ['paper-plugins', t('Плагины для Paper', 'Custom Paper plugins')]
      ]
    },
    biz: {
      ids: ['landing', 'web', 'shop', 'booking', 'brand'],
      catalog: 'business',
      links: [['business-website', t('Сайт для компании', 'Company website')]]
    }
  }

  root.innerHTML = `
    <div class="q-intro">
      <h2>${t('Соберите проект', 'Plan your project')}</h2>
      <p>${t('Отметьте нужные услуги, чтобы узнать стартовую цену. В одной смете можно объединить задачи для Minecraft и бизнеса.', 'Select services to see a starting price. You can combine Minecraft and business tasks in one estimate.')}</p>
      <div class="q-switch" role="group" aria-label="${t('Направление', 'Category')}">
        <button type="button" data-qgroup="mc">Minecraft</button>
        <button type="button" data-qgroup="biz">${labels.biz}</button>
      </div>
    </div>
    <div class="q-plan">
      <div class="q-list" role="group"></div>
      <div class="q-summary">
        <div role="status" aria-atomic="true"><small></small><strong></strong></div>
        <a href="#contact" hidden>${t('К брифу ↓','Write brief ↓')}</a>
        <button type="button" aria-haspopup="dialog"><span></span>${arrow}</button>
      </div>
    </div>
    <nav class="q-links" aria-label="${t('Услуги и пакеты', 'Services and packages')}"></nav>`
  const list = root.querySelector('.q-list')
  const links = root.querySelector('.q-links')
  const count = root.querySelector('.q-summary small')
  const total = root.querySelector('.q-summary strong')
  const cta = root.querySelector('.q-summary button')
  const tabs = root.querySelectorAll('[data-qgroup]')
  let active

  function sync() {
    const chosen = portal.chosen()
    for (const button of list.querySelectorAll('[data-qkey]')) {
      const offer = portal.byKey.get(button.dataset.qkey)
      button.setAttribute('aria-pressed', String(chosen.includes(offer)))
      button.querySelector('span').textContent = portal.price([offer])
    }
    const n = chosen.length
    count.textContent = t('Услуг в проекте', 'Services selected') + ' · ' + n
    total.textContent = n ? window.RM8?.price(true) || portal.price(chosen) : '0 ' + (portal.money === 'rub' ? '₽' : '€')
    root.querySelector('.q-summary a').hidden=!n
    cta.dataset.panel = n ? 'project' : 'guide'
    cta.querySelector('span').textContent = n ? t('Открыть смету', 'View estimate') : t('Подобрать услуги', 'Help me choose')
  }

  function art(offer) {
    // Match the indices of the two icon sheets used in the full catalogues.
    const business = offer.group === 'biz'
    const columns = business ? 7 : 3
    const index = business ? window.businessServices.findIndex(s => s.id === offer.id) : offer.art
    const x = index % columns * 100 / (columns - 1)
    const y = Math.floor(index / columns) * 100 / (business ? 2 : 3)
    return `<i class="rm-picture ${offer.group}" style="background-position:${x}% ${y}%" aria-hidden="true"></i>`
  }

  function render(group) {
    if (!['mc', 'biz'].includes(group) || group === active) return
    active = group
    const {ids, catalog, links: guides} = groups[group]
    tabs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.qgroup === group)))
    list.setAttribute('aria-label', labels[group])
    const services = portal.codes(ids.map(id => group + ':' + id))
    list.innerHTML = services.map(s => `
      <div class="q-row"><button type="button" data-qkey="${s.key}">
        ${art(s)}<b>${s.title}</b><span></span>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 12h12M12 6v12"/><path d="m6 12 4 4 8-8"/>
        </svg>
      </button>
      <button type="button" data-fav="${s.key}"></button>
      <div class="q-detail">${s.scope} <a href="${s.href}">${t('Подробнее', 'View details')} ${arrow}</a></div>
     </div>`).join('')
    links.innerHTML = `
      <a href="${catalog + suffix}#rates">${t('Все услуги', 'All services')} · ${portal.items.filter(s => s.group === group).length} ${arrow}</a>
      <a href="packages${suffix}?area=${group}">${t('Сравнить пакеты', 'Compare packages')} ${arrow}</a>` +
      guides.map(([url, name]) => `<a href="${url + suffix}">${name} ${arrow}</a>`).join('')
    sync()
    window.RM8?.refresh()
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && window.RMFX) {
      window.RMFX.ink([...list.children], {translateY: [6, 0], opacity: [.65, 1], duration: 245, delay: (_, i) => i * 25, ease: 'out(3)'})
    }
  }
  tabs.forEach(button => button.addEventListener('click', () => {
    render(button.dataset.qgroup)
    document.dispatchEvent(new CustomEvent('rm:quote', {detail: active}))
  }))
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-qkey]')
    if (button) window.rmStore.toggle(button.dataset.qkey)
  })
  document.addEventListener('rm:direction', event => render(event.detail))
  window.addEventListener('rmchange', sync)
  window.addEventListener('storage', event => {
    if (event.key === 'rm8.configs') sync()
  })
  document.addEventListener('click', event => {
    if (event.target.closest('[data-currency]')) sync()
  })
  render('mc')
})()
