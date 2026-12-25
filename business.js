(() => {
  const language = document.documentElement.lang;
  const ru = language === 'ru';
  const t = (a,b) => ru?a:b;
  const one = q => document.querySelector(q);
  const items = window.businessServices;
  const groups = [
    ['web',t('Сайты и приложения','Websites & apps'),'M3 5h18v14H3z M3 9h18M6 7h.2M9 7h.2M7 14l2 2 4-4M16 13h2M16 16h2'],
    ['design',t('Дизайн и бренд','Design & brand'),'M13 3h7v7L9 21H3v-6ZM13 3l7 7M3 15l6 6M16 6 6 16'],
    ['tools',t('Автоматизация','Automation'),'M3 3h7v7H3z M14 14h7v7h-7z M14 6h4v4M10 18H6v-4M8 16l2 2-2 2M16 8l2 2 2-2'],
    ['audit',t('Аудит и QA','Audits & QA'),'M12 2l9 4v6q0 6-9 10Q3 18 3 12V6z M8 12l3 3 5-6'],
    ['growth',t('SEO и поддержка','SEO & support'),'M3 20h18M5 16v-3m6 3V9m6 7v-5M4 10l5-5 4 2 6-5M15 2h4v4']
  ];
  const svg=d=>'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
  const prices = ({rub,eur}) => {
    const r = rub.toLocaleString('ru-RU')+' ₽', e = eur.toLocaleString('en-US');
    return ru ? ['от '+r,'от '+e+' €'] : ['from €'+e,'from '+r];
  };
  const displayPrice = value => {
    const [main,alt] = prices(value);
    return '<strong>'+main+'</strong><small>'+t('или ','or ')+alt+'</small>';
  };
  const search = one('#biz-search');
  const normal = s => s.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]/g,'');
  const aliases = {landing:'лендинг лендинги', web:'корпоративный сайт', integrations:'интеграции', slides:'КП', security:'безопасность', ux:'UX UI', seo:'SEO', qa:'QA', shop:'магазин интернет-магазин'};
  const picked = new Set();
  const key = 'rivetmint.business.selection';
  try {
    const saved=rmStore.group('biz');
    for (const id of saved) if(items.some(item=>item.id===id))picked.add(id);
  } catch {}
  const packageName=()=>window.rivetPacks.match('biz',[...picked]);
  function selectPack(slug){
    const pack=window.rivetPacks.get('biz',slug);
    if(!pack)return;
    picked.clear();
    pack[1].forEach(id=>picked.add(id));
  }
  function setServices(ids){
    const valid=items.filter(s=>ids.includes(s.id));
    if(!valid.length)return;
    picked.clear();
    valid.forEach(s=>picked.add(s.id));
  }
  const url = new URL(location.href);
  const fromBundle=url.searchParams.has('pack')||url.searchParams.has('service');
  if(url.searchParams.has('service')){
    setServices(url.searchParams.get('service').split(','));
    url.searchParams.delete('service');
    if(/^https?:$/.test(location.protocol))history.replaceState(null,'',url);
  }
  if(url.searchParams.has('pack')){
    selectPack(url.searchParams.get('pack'));
    url.searchParams.delete('pack');
    if(/^https?:$/.test(location.protocol))history.replaceState(null,'',url);
  }
  const chosen=()=>items.filter(item=>picked.has(item.id));
  const priceSum=()=>chosen().reduce((s,i)=>({rub:s.rub+i.rub,eur:s.eur+i.eur}),{rub:0,eur:0});
  one('#b-groups').innerHTML='<button data-cat="" id="b-all">'+t('Все услуги','All services')+'</button>'+groups.map(([id,name,icon])=>`<button data-cat="${id}" aria-controls="b-catalog">${svg(icon)}${name}</button>`).join('');
  one('#b-options').innerHTML=groups.map(([id,name])=>'<fieldset><legend>'+name+'</legend>'+items.filter(i=>i.group===id).map(i=>`<label><input type="checkbox" value="${i.id}"><span>${i[language].name}</span><b>${prices(i)[0]}</b></label>`).join('')+'</fieldset>').join('');
  const panel = one('#b-catalog');
  // Tile positions in the seven-column atlas are keyed independently of
  // catalogue order. Both languages share the artwork and the selection.
  const cards={
    brand:[0,'#ffb9cf','Логотип, палитра, шрифты, упаковка и правила оформления.','Logo, colors, typography, packaging and brand guidelines.'],
    ux:[1,'#c7c1ff','Прототипы в Figma, экраны, формы и компоненты интерфейса.','Figma prototypes, screen layouts, forms and reusable components.'],
    creative:[2,'#ffd3a0','Обложки, баннеры, публикации и карточки товаров.','Covers, ad banners, social posts and product images.'],
    slides:[3,'#accdff','Слайды для встреч, каталоги, отчёты и диаграммы.','Sales decks, catalogs, reports and charts.'],
    landing:[4,'#a2dbff','Страницы продуктов и услуг, регистрация на события, сбор заявок.','Product and service pages, event sign-ups and contact forms.'],
    web:[5,'#93e4da','Услуги, проекты, филиалы и новости с панелью управления.','Services, projects, locations and news with a content editor.'],
    shop:[6,'#ffd39e','Каталог, корзина, оформление заказа, оплата и доставка.','Product catalog, cart, checkout, payments and shipping.'],
    apps:[7,'#c4c6ff','Учёт заявок, расчёт смет, расписания и согласования.','Request tracking, estimates, scheduling and approvals.'],
    portal:[8,'#f5bbf7','Профили клиентов, история заказов, документы и поддержка.','Customer profiles, order history, documents and support.'],
    crm:[9,'#ffe19f','Карточки клиентов, этапы сделок, задачи и напоминания.','Customer records, deal stages, tasks and reminders.'],
    dashboard:[10,'#b7e9bc','Продажи и прибыль, загрузка команды и результаты рекламы.','Sales, profits, team workload and campaign performance.'],
    booking:[11,'#ffb9ae','Свободные часы, запись, перенос визита и напоминания.','Availability, booking, rescheduling and reminders.'],
    bot:[12,'#b6d5ff','Приём заявок, ответы на вопросы и уведомления о заказах.','Requests, answers to common questions and order updates.'],
    automation:[13,'#95dfed','Выставление счетов, проверка форм и отчёты по расписанию.','Invoicing, form validation and scheduled reports.'],
    integrations:[14,'#e0c3ff','Обмен заказами, остатками и статусами между сайтом, CRM и 1С.','Sync orders, inventory and status updates across your business tools.'],
    audit:[15,'#daf1ad','Проверка навигации, форм и пути от первого визита до заявки.','Review navigation, forms and the path from first visit to enquiry.'],
    technical:[16,'#a4c9ff','Скорость загрузки, стабильность вёрстки и ошибки браузера.','Page speed, layout stability and browser errors.'],
    security:[17,'#ffce99','Роли сотрудников, защита входа и резервные копии.','Staff roles, sign-in security and backups.'],
    qa:[18,'#fdc9d6','Проверка ключевых сценариев на разных устройствах и в браузерах.','Test key workflows across devices and browsers.'],
    seo:[19,'#9bede0','Поисковые запросы, заголовки, индексация и разметка товаров.','Keyword research, titles, indexing and product markup.'],
    support:[20,'#c6c1ff','Новые разделы, правки вёрстки, обновления и исправление ошибок.','New sections, layout changes, updates and bug fixes.']
  };
  const terms = new Map(items.map(item=>[item.id,normal([...cards[item.id].slice(2),item.id,aliases[item.id],item.group==="design"?"дизайн design":"",item.group==="audit"?"аудит audit":"",item.ru.name,item.en.name,...item.ru.jobs,...item.en.jobs,item[language].intro,item[language].base].join(' '))]));
  const jobs=new Map();
  try{
    const saved=JSON.parse(sessionStorage.getItem(key+'.jobs')||'{}');
    for(const item of items)if(!fromBundle&&picked.has(item.id)&&Array.isArray(saved[item.id])){
      jobs.set(item.id,new Set(saved[item.id].filter(i=>Number.isInteger(i)&&item[language].jobs[i])));
    }
  }catch{}
  const cardMarkup=item=>{
    const d=item[language], [tile,tone,shortRu,shortEn]=cards[item.id];
    const vars='--tone:'+tone+';--col:'+(tile%7)+';--row:'+Math.floor(tile/7);
    return `<article id="service-${item.id}" style="${vars}">
      <a class="b-open" href="#service-${item.id}" aria-haspopup="dialog" aria-controls="detail">
        <span class="b-art" aria-hidden="true"></span>
        <h3>${d.name}</h3>
        <p>${t(shortRu,shortEn)}</p>
        <span class="b-price">${displayPrice(item)}</span>
      </a>
      <button data-add="${item.id}"></button></article>`;
  };
  panel.innerHTML=groups.map(([group])=>items.filter(s=>s.group===group).map(cardMarkup).join('')).join('');
  const modal=one('#detail'),scope=one('#b-scope'),share=one('#b-link');
  let active,opener,previousHash='',noticeTimer;
  const shareLabel=t('Ссылка на услугу','Copy service link');
  function openService(item,card){
    active=item;
    opener=card.querySelector('.b-open');
    one('#detail .detail-cover').style.cssText=card.style.cssText;
    one('#detail .eyebrow').textContent=groups.find(g=>g[0]===item.group)[1];
    const d=item[language];
    one('#b-title').textContent=d.name;
    one('#b-intro').textContent=d.intro;
    one('#b-rate').innerHTML=displayPrice(item);
    one('#b-base').textContent=d.base;
    one('#b-extra').textContent=d.extra;
    one('#b-jobs').innerHTML=d.jobs.map((name,index)=>`<button data-job="${index}" aria-pressed="${!!jobs.get(item.id)?.has(index)}"><span>${name}</span>${svg('M5 12h14M12 5v14')}</button>`).join('');
    share.classList.remove('done');
    share.querySelector('span').textContent=shareLabel;
    one('#b-link-url').hidden=true;
    if(!modal.open)modal.showModal();
    scope.scrollTop=0;
    syncModal();
  }
  function syncModal(){
    if(!active)return;
    const inQuote=picked.has(active.id);
    one('#b-action').textContent=inQuote?t('К расчёту','View estimate'):t('Добавить в смету','Add to estimate');
    one('#b-del').hidden=!inQuote;
    for(const btn of modal.querySelectorAll('[data-job]')){
      const checked=!!jobs.get(active.id)?.has(Number(btn.dataset.job));
      btn.setAttribute('aria-pressed',String(checked));
      btn.querySelector('path').setAttribute('d',checked?'M5 12l5 5 9-10':'M5 12h14M12 5v14');
    }
  }
  panel.addEventListener('click',e=>{
    const link=e.target.closest('.b-open');
    if(!link||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    previousHash=location.hash;
    history.pushState(null,'',link.hash);
    one('.switch').hash=link.hash;
    openService(items.find(item=>'#service-'+item.id===link.hash),link.closest('article'));
  });
  one('#b-jobs').onclick=e=>{
    const btn=e.target.closest('[data-job]');
    if(!btn)return;
    const id=active.id,i=Number(btn.dataset.job),set=jobs.get(id)||new Set();
    if(set.has(i))set.delete(i);else set.add(i);
    jobs.set(id,set);
    if(set.size)picked.add(id);else picked.delete(id);
    update();
  };
  function dismiss(){
    if(!modal.open)return;
    modal.close();
    if(location.hash==='#service-'+active.id){
      history.replaceState(null,'',location.pathname+location.search+(previousHash||'#catalog'));
      one('.switch').hash=location.hash;
    }
    active=null;
    opener?.focus({preventScroll:true});
  }
  modal.oncancel=e=>{e.preventDefault();dismiss()};
  modal.querySelector('.close').onclick=dismiss;
  modal.onclick=e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
  };
  one('#b-action').onclick=()=>{
    const added=picked.has(active.id);
    picked.add(active.id);update();dismiss();
    if(added){location.hash='estimate';one('#estimate').scrollIntoView()}
  };
  one('#b-del').onclick=()=>{picked.delete(active.id);update()};
  share.onclick=async()=>{
    const link=new URL(location.pathname+location.hash,location.href).href;
    try{
      await navigator.clipboard.writeText(link);
      share.classList.add('done');
      share.querySelector('span').textContent=t('Скопировано','Copied');
      clearTimeout(noticeTimer);
      noticeTimer=setTimeout(()=>{share.querySelector('span').textContent=shareLabel;share.classList.remove('done')},1800);
    }catch{
      const field=one('#b-link-url');
      field.value=link;field.hidden=false;field.select();
    }
  };
  function filter(group){
    const words=search.value.trim().split(/\s+/).map(normal).filter(Boolean);
    let count=0;
    for(const i of items){
      const on=(!group||group===i.group)&&words.every(w=>terms.get(i.id).includes(w));
      one('#service-'+i.id).hidden=!on;
      if(on)count++;
    }
    one('#b-empty').hidden=!!count;
    one('#b-heading').textContent=(group?groups.find(g=>g[0]===group)[1]:words.length?t('Результаты','Results'):t('Все услуги','All services'))+' · '+count;
    document.querySelectorAll('[data-cat]').forEach(btn=>btn.setAttribute('aria-pressed',String(!words.length&&btn.dataset.cat===group)));
  }
  function changeCategory(value){
    search.value='';
    filter(value);
  }
  search.oninput=()=>filter('');
  const result=one('#b-result'),draft=one('#b-text');
  window.addEventListener('rmchange',event=>{
    if(event.detail==='business')return
    picked.clear()
    rmStore.group('biz').forEach(id=>picked.add(id))
    update(true)
  })
  function update(localOnly=false){
    if(!localOnly)rmStore.replace('biz',[...picked],'business')

    for(const id of jobs.keys())if(!picked.has(id))jobs.delete(id);
    try {
      sessionStorage.setItem(key,JSON.stringify([...picked]));
      sessionStorage.setItem(key+'.jobs',JSON.stringify(Object.fromEntries([...jobs].map(([id,set])=>[id,[...set]]))));
    }catch{}
    syncModal();
    one('#b-error').textContent='';
    for(const i of items){
      const on=picked.has(i.id);
      const label=on?t('Убрать из сметы','Remove from estimate'):t('Добавить в смету','Add to estimate');
      const btn=one('[data-add="'+i.id+'"]');
      btn.title=label;
      btn.setAttribute('aria-label',label+' — '+i[language].name);
      btn.setAttribute('aria-pressed',String(on));
      btn.innerHTML=svg(on?'M5 12l5 5 9-10':'M5 12h14M12 5v14');
      one('#b-options input[value="'+i.id+'"]').checked=on;
    }
    one('#b-package').hidden=!packageName();
    one('#b-package').textContent=packageName();
    one('#b-lines').innerHTML=chosen().map(i=>`<div><span>${i[language].name}<small>${tasksFor(i)}</small></span><b>${prices(i)[0]}</b><button aria-label="${t('Убрать','Remove')} ${i[language].name}" data-remove="${i.id}">×</button></div>`).join('');
    one('#b-total').innerHTML=picked.size?displayPrice(priceSum()):t('Выберите услуги или опишите задачу','Choose services or describe your goals');
    one('.b-sum').hidden=!picked.size;
    one('.b-sum span').textContent=t('В смете','Selected')+' · '+picked.size+'　'+prices(priceSum()).join(' / ');
  }
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-cat],[data-add],[data-remove],[data-bundle]');
    if(!btn)return;
    const {cat,add,remove,bundle}=btn.dataset;
    if(cat!==undefined){changeCategory(cat);return}
    if(bundle){
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      if(!btn.hasAttribute('href'))return;
      jobs.clear();
      setServices(btn.dataset.services.split(','));
      location.hash='estimate';
      one('#estimate').scrollIntoView();
    }
    if(add){if(picked.has(add))picked.delete(add);else picked.add(add)}
    if(remove)picked.delete(remove);
    update();
  });
  one('#b-options').onchange=e=>{
    if(e.target.checked)picked.add(e.target.value);
    else picked.delete(e.target.value);
    update();
  };
  function tasksFor(item){
    return item[language].jobs.filter((_,index)=>jobs.get(item.id)?.has(index)).join(', ');
  }
  function edit(){
    one('#b-notice').textContent=draft.value.length>2000?t('Текст длиннее одного сообщения Discord. Скачайте TXT или отправьте его по частям.','This brief is longer than one Discord message. Download the TXT or send it in parts.'):'';
    one('#b-copy').disabled=one('#b-file').disabled=!draft.value.trim();
  }
  draft.oninput=edit;
  one('#b-build').onclick=()=>{
    const goal=one('#b-goal').value.trim(), date=one('#b-date').value.trim();
    if(!goal&&!picked.size){
      one('#b-error').textContent=t('Выберите услуги или опишите задачу.','Select services or describe your project.');
      one('#b-goal').focus();return;
    }
    draft.value=[
      t('Привет, Rivetmint! Хочу обсудить проект для бизнеса.','Hi Rivetmint! I’d like to discuss a business project.'),
      packageName()?t('Пакет — ','Package — ')+packageName():'',
      picked.size?t('Услуги — ','Services — ')+chosen().map(item=>item[language].name).join(', '):'',
      ...chosen().filter(item=>tasksFor(item)).map(item=>item[language].name+' — '+tasksFor(item)),
      goal, date?t('Желаемый срок — ','Target date — ')+date:'',
      picked.size?t('Предварительная смета — ','Base estimate — ')+prices(priceSum()).join(t(' или ',' or ')):'',
      t('Подскажите, что понадобится для старта, итоговую стоимость и сроки.','Please let me know what you need to get started, along with a quote and timeline.')
    ].filter(Boolean).join('\n\n');
    edit();result.showModal();
  };
  one('#b-result .close').onclick=()=>result.close();
  one('#b-copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(draft.value);one('#b-notice').textContent=t('Скопировано','Copied')}
    catch{draft.select();one('#b-notice').textContent=t('Скопируйте выделенный текст.','Copy the selected text.')}
  };
  one('#b-file').onclick=()=>{
    const url=URL.createObjectURL(new Blob(['\uFEFF',draft.value],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='Rivetmint-Business-'+language+'.txt';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  };
  function showSection(){
    const match=items.find(i=>'#service-'+i.id===location.hash);
    if(!match){dismiss();return}
    const card=one('#service-'+match.id);
    if(card.hidden)changeCategory(match.group);
    one('.switch').hash=location.hash;
    openService(match,card);
  }
  filter('');update();showSection();
  window.addEventListener('hashchange',showSection);
})();
