/* Catalogue controls layered on top of the original filters and price sorting. */
(() => {
  function prepareServices() {
    const main = document.querySelector('#main');
    const tools = main?.querySelector('#rates.v9-tools');
    const groups = main?.querySelector('.catalog-bar :is(.filters,#b-groups)');
    const field = tools?.querySelector('input');
    const en = document.documentElement.lang.startsWith('en');
    if (!groups || !tools || !field || tools.querySelector('.rm17-filter')) return;
    const actions = main.querySelector('.catalog-actions');
    const store = main.querySelector('.catalog-copy .store-entry');
    if (actions && actions.children.length >= 4) {
      const row = document.createElement('div');
      row.className = 'rm17-links';
      row.append(...Array.from(actions.children).slice(2));
      if (store) row.append(store);
      actions.after(row);
    }
    const expand = document.createElement('button');
    expand.type = 'button';
    expand.className = 'rm17-filter';
    expand.append(en ? 'Categories' : 'Категории');
    groups.id ||= 'rm17-categories';
    expand.setAttribute('aria-controls',groups.id);
    expand.setAttribute('aria-expanded','false');
    tools.append(expand);
    expand.addEventListener('click', () => {
      expand.setAttribute('aria-expanded',String(groups.classList.toggle('rm17-expanded')));
    });
    const clear = document.createElement('button');
    clear.className = 'rm17-reset';
    clear.type = 'button';
    clear.textContent = en ? 'Reset' : 'Сбросить';
    tools.append(clear);
    const sort = tools.querySelector('select');
    function sync() {
      const active = groups.querySelector('[aria-pressed=true]');
      clear.hidden = !field.value && (!sort || sort.value === '0') && (!active || active === groups.querySelector('button'));
    }
    clear.addEventListener('click', () => {
      field.value = '';
      field.dispatchEvent(new Event('input',{bubbles:true}));
      groups.querySelector('button')?.click();
      groups.scrollLeft = 0;
      if (sort) {
        sort.value = '0';
        sort.dispatchEvent(new Event('change',{bubbles:true}));
      }
      field.focus({preventScroll:true});
      sync();
    });
    new MutationObserver(sync).observe(groups,{subtree:true,attributes:true,attributeFilter:['aria-pressed'],childList:true});
    field.addEventListener('input', sync);
    sort?.addEventListener('change',sync);
    const count = tools.querySelector('sup');
    if (count) {
      count.removeAttribute('aria-hidden');
      count.setAttribute('aria-live','polite');
    }
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',prepareServices,{once:true});
  else prepareServices();
})();
