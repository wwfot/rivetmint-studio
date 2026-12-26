(() => {
  function init() {
    const main = document.querySelector('#main');
    const portal = window.RMPortal;
    if (!main || !portal) return;
    const en = document.documentElement.lang.startsWith('en');
    const t = (ru,eng) => en ? eng : ru;
    const page = main.querySelector('.service-page[data-service]');
    if (page) {
      const offer = portal.byKey.get('mc:' + page.dataset.service);
      const heading = page.querySelector('.detail-cover h1');
      if (offer && heading && !page.querySelector('.v9-cost')) {
        const rate = document.createElement('span');
        rate.className = 'v9-cost';
        rate.textContent = portal.both([offer]);
        heading.after(rate);
        page.querySelectorAll('a[href$="#services"]').forEach(a => a.hash = 'rates');
      }
      return;
    }
    const bar = main.querySelector('.catalog-bar');
    const grid = main.querySelector('#cards,#b-catalog');
    if (!bar || !grid || main.querySelector('.v9-tools')) return;
    const articles = [...grid.querySelectorAll(':scope > article')];
    const search = bar.querySelector('.find');
    if (!articles.length || !search) return;
    const tools = document.createElement('div');
    tools.id = 'rates';
    tools.className = 'v9-tools';
    tools.innerHTML = '<h2>' + t('Услуги и цены','Services & pricing') + ' <sup aria-hidden="true"></sup></h2>';
    const sort = document.createElement('select');
    sort.setAttribute('aria-label', t('Порядок услуг', 'Sort services'));
    sort.add(new Option(t('Сортировка','Sort by'), '0'));
    sort.add(new Option(t('Цена ↑','Price ↑'), '1'));
    sort.add(new Option(t('Цена ↓','Price ↓'), '-1'));
    const offers = articles.map(a => portal.byKey.get(grid.id === 'cards' ? 'mc:' + a.id : 'biz:' + a.id.replace(/^service-/, '')));
    tools.append(search);
    if (offers.every(Boolean)) {
      tools.append(sort);
      sort.addEventListener('change', () => {
        const unit = portal.money;
        const order = articles.map((_,i) => i);
        order.sort((a,b) => Number(sort.value) * (offers[a][unit] - offers[b][unit]));
        grid.append(...order.map(i => articles[i]));
      });
    }
    bar.before(tools);
    const count = () => tools.querySelector('sup').textContent = articles.filter(a => !a.hidden).length;
    new MutationObserver(count).observe(grid,{subtree:true,attributes:true,attributeFilter:['hidden']});
    count();
    const jump = document.createElement('a');
    jump.href = '#rates';
    jump.textContent = t('Выбрать услугу ↓','Browse services ↓');
    main.querySelector('.catalog-actions')?.prepend(jump);
    if (location.hash === '#rates') tools.scrollIntoView();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
