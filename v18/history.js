(() => {
  const stage = document.querySelector('#orders .o-stage')
  if (!stage || new URLSearchParams(location.search).get('operator') === '1') return
  const ru = document.documentElement.lang === 'ru'
  const t = (a,b) => ru ? a : b
  const statuses = {
    new:t('Получена','Received'), discuss:t('Обсуждение','In discussion'),
    work:t('В работе','In progress'), review:t('На проверке','Review'),
    done:t('Готово','Completed'), cancelled:t('Отменена','Cancelled')
  }
  const clock = new Intl.DateTimeFormat(ru?'ru-RU':'en-GB',{dateStyle:'medium',timeStyle:'short'})
  let user, pending
  function ticket(item) {
    const button = document.createElement('button')
    button.type = 'button'
    button.dataset.ticket = item.ref
    button.dataset.state = item.status
    button.innerHTML = '<b></b><time></time><span></span><i aria-hidden="true">→</i>'
    button.querySelector('b').textContent = '#'+item.ref
    const time = button.querySelector('time')
    time.dateTime = new Date(item.updated).toISOString()
    time.textContent = t('Обновлено ','Updated ')+clock.format(item.updated)
    button.querySelector('span').textContent = statuses[item.status] || item.status
    return button
  }
  async function load(panel) {
    pending?.abort()
    const controller = new AbortController()
    pending = controller
    const list = panel.querySelector('.receipt-list')
    const refresh = panel.querySelector('button')
    refresh.disabled = true
    try {
      const response = await fetch('api/account/orders',{
        cache:'no-store', credentials:'same-origin', redirect:'error',
        signal:AbortSignal.any?.([controller.signal,AbortSignal.timeout(12000)]) || controller.signal
      })
      if(controller.signal.aborted) return
      if(response.status === 401) {
        window.dispatchEvent(new CustomEvent('rm:account',{detail:{name:null}}))
        return
      }
      if(!response.ok) throw Error()
      const {orders} = await response.json()
      if(controller.signal.aborted || !panel.isConnected) return
      if(!orders.length) {
        list.textContent = t('Здесь появятся заявки, которые вы отправите из аккаунта. Для гостевой заявки используйте ключ ниже.',
          'Enquiries sent from this account will appear here. For guest enquiries, use your key below.')
      } else list.replaceChildren(...orders.map(ticket))
    } catch {
      if(!controller.signal.aborted) list.textContent = t('Не удалось загрузить заявки. Нажмите «Обновить».','Could not load enquiries. Select Refresh to try again.')
    } finally {
      if(!controller.signal.aborted) refresh.disabled = false
    }
  }
  function display() {
    const contact = stage.querySelector('#o-create [name=contact]')
    if(contact && !contact.value && user?.profile?.contact && !contact.dataset.prefilled) {
      contact.value = user.profile.contact
      contact.dataset.prefilled = '1'
    }
    const home = stage.querySelector('.o-home')
    if(!home || stage.querySelector('.receipts18') || !user) return
    const panel = document.createElement('div')
    panel.className = 'receipts18'
    if(!user.name) {
      panel.innerHTML = `<p>${t('Войдите до отправки, чтобы открывать переписку без ключа.','Sign in before submitting to access the conversation without a key.')}</p>
        <a class="o-cta" href="#account">${t('Войти','Sign in')} →</a>`
    } else {
      panel.innerHTML = `<div><h3>${t('Мои заявки','My enquiries')}</h3>
        <button type="button">${t('Обновить','Refresh')}</button></div>
        <div class="receipt-list" role="status">${t('Загружаем заявки…','Loading enquiries…')}</div>`
      panel.querySelector('button').onclick = e => {e.stopPropagation();load(panel)}
    }
    home.before(panel)
    if(user.name) load(panel)
  }
  addEventListener('rm:account', e => {
    user = e.detail
    pending?.abort()
    stage.querySelector('.receipts18')?.remove()
    display()
  })
  addEventListener('rm:profile', e => {if(user?.name) user.profile = e.detail})
  addEventListener('pagehide', () => {pending?.abort();user = null})
  new MutationObserver(display).observe(stage,{childList:true})
})()
