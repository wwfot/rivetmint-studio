/* Shared site menu. Each host keeps its own dialog, draft and navigation handlers. */
(() => {
  'use strict'
  const ru = document.documentElement.lang === 'ru'
  const t = (a,b) => ru ? a : b
  const page = name => name + t('.html','-en.html')
  const desk = page('desk')
  const account = (location.origin === 'https://wwfot.github.io'
    ? 'https://rivetmint-production.up.railway.app/' : '') + desk
  const accountTitle = t('Личный кабинет','My account')
  const paths = {
    user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21a8 7 0 0 1 16 0',
    services:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    shop:'M4 8h16l1.5 13h-19L4 8Z M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10',
    project:'M2.5 7V5.5A1.5 1.5 0 0 1 4 4h5l2.5 3H20A1.5 1.5 0 0 1 21.5 8.5v10A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5Z M3 11h18',
    studio:'M12 2.5 21 8v9l-9 5-9-5V8Z M3.3 8.1 12 13l8.7-4.9 M12 13v8.5 M7.5 5.3l9 5.3',
    home:'M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3Z',
    language:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M3 12h18 M12 3c-5 5-5 13 0 18 5-5 5-13 0-18Z',
    theme:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 3v18 M12 7l3-3 M12 12l6-6 M12 17l8-8 M14 20l6-6',
    arrow:'M5 19 19 5 M6 5h13v13',
    down:'m6 9 6 6 6-6'
  }
  const glyph = id => `<svg class="sn-${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[id]}"/></svg>`
  // GitHub Pages shares the same authenticated workspace as the live site.
  const profile = account+'#account'
  const tools = document.querySelector('header .top-tools')
  if (tools) tools.querySelector('.burger').insertAdjacentHTML('beforebegin',
    `<a class="bare sn-profile" aria-label="${accountTitle}" title="${accountTitle}" referrerpolicy="no-referrer" href="${profile}">${glyph('user')}</a>`)
  for (const entry of document.querySelectorAll('.rm-side .v8-user')) {
    entry.href = profile
    entry.referrerPolicy = 'no-referrer'
    entry.title = accountTitle
    entry.setAttribute('aria-label',accountTitle)
  }
  const link = (href,label,route='') => `<a href="${href}"${route?` data-go="${route}"`:''}>${label}${glyph('arrow')}</a>`
  const button = (attrs,label) => `<button type="button" ${attrs}>${label}${glyph('arrow')}</button>`
  const panel = (id,label) => button(`data-panel="${id}"`,label)
  const group = (id,title,contents) => `<details name="shore-nav" data-group="${id}">
    <summary>${glyph(id)}<span>${title}</span>${glyph('down')}</summary>
    <div class="sn-items">${contents.join('')}</div>
  </details>`

  window.shoreMenu = ({legacy=false, theme=false, count=0}={}) => {
    const draft = t('Черновик проекта','Project draft') + (count ? ' · '+Number(count) : '')
    const contact = t('Обсудить проект','Discuss a project')
    const find = t('Подобрать услуги','Find services')
    const language = t('en','ru')
    const switchTheme = t('Сменить тему','Switch theme')
    return `<nav class="shore-nav" aria-label="${t('Разделы сайта','Site sections')}">
      <a class="sn-account" href="${profile}" referrerpolicy="no-referrer">${glyph('user')}<span>${accountTitle}</span>${glyph('arrow')}</a>
      ${group('services',t('Услуги','Services'),[
        link(page('catalog'),t('Каталог услуг','Service catalog'),'catalog'),
        link(page('catalog')+'?build=1',t('Собрать проект','Plan a project')),
        link(page('catalog')+'#packs',t('Пакеты услуг','Service packages'),'packs'),
        link(page('packages'),t('Сравнить пакеты','Compare packages')),
        legacy ? panel('guide',find) : link(page('brief')+'#architect',find),
        link(page('config'),t('Рассчитать стоимость','Plan your budget')),
        legacy ? panel('search',t('Поиск по сайту','Search the site')) : ''
      ])}
      ${group('shop',t('Магазин','Shop'),[
        link(page('shop'),t('Готовые плагины','Browse plugins'),'shop'),
        link(page('plugin-tools'),t('Настройка плагинов','Plugin editors')),
        link(account+'#purchases',t('Покупки и лицензии','Purchases & licenses'))
      ])}
      ${group('project',t('Мой проект','My project'),[
        legacy ? link(page('catalog')+'#project',draft) : button('class="request"',draft),
        legacy ? panel('project',t('Смета проекта','Project estimate')) : link(desk+'#estimate',t('Смета проекта','Project estimate')),
        link(page('tools'),t('Инструменты','Tools')),
        link(page('catalog')+'?saved=1&list=1',t('Избранное','Saved services')),
        link(account+'#orders',t('Мои заявки','My requests'))
      ])}
      ${group('studio',t('Студия','Studio'),[
        link(page('studio'),t('О студии','About RivetMint')),
        link(page('legal'),t('Реквизиты и документы','Business details and documents')),
        link(page('team'),t('Команда и условия','Team & terms')),
        legacy ? panel('contact',contact) : button('class="request"',contact),
        legacy ? '' : button('id="replay"',t('Повторить заставку','Replay intro'))
      ])}
      <div class="sn-foot">
        <a href="${t('index.html','en.html')}" data-go="home">${glyph('home')}${t('Главная','Home')}</a>
        ${theme ? `<button type="button" data-theme-switch aria-label="${switchTheme}" title="${switchTheme}">${glyph('theme')}</button>` : ''}
        <a id="alt17" lang="${language}" hreflang="${language}" href="${t('en.html','index.html')}">${glyph('language')}${t('English','Русский')}</a>
      </div>
    </nav>`
  }

  // Keep the summary and first few actions reachable in short landscape windows.
  document.addEventListener('toggle',event => {
    const item = event.target
    if (!item.open || !item.matches('.shore-nav > details')) return
    const nav = item.parentElement
    for (const other of nav.querySelectorAll('details[open]')) {
      if (other !== item) other.open = false
    }
    const box = nav.closest('.rm-body,dialog')
    if (!box) return
    requestAnimationFrame(() => {
      if (!item.isConnected || !item.open) return
      const top = item.getBoundingClientRect().top
      const frame = box.getBoundingClientRect()
      const cap = box.matches('dialog') ? box.querySelector('.topDlg').offsetHeight : 0
      // When returning from a form, preserve its link in the visible area,
      // even if the whole group is taller than the landscape viewport.
      const focused = document.activeElement
      if (item.contains(focused) && focused.closest('.sn-items')) {
        const row = focused.getBoundingClientRect()
        if (row.bottom > frame.bottom-4) box.scrollTop += row.bottom-frame.bottom+4
        else if (row.top < frame.top+cap+4) box.scrollTop += row.top-frame.top-cap-4
        return
      }
      const gap = top-frame.top-cap
      if (gap < 0 || top + Math.min(item.offsetHeight,196) > frame.bottom) box.scrollTop += gap
    })
  },true)
})()
