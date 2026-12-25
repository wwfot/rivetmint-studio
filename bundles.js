(() => {
  const ru = document.documentElement.lang === 'ru';
  const t = (a,b) => ru ? a : b;
  const packs = {mc: [
["survival",["packs", "plugins-custom", "qa"],"Server Starter",t("Откройте Survival на Paper со стартовым квестом. Проверим прохождение от входа до награды.","Launch Paper Survival with a starter quest and test the path from first join to reward."), ...["packs", "plugins-custom", "qa"].map(id=>window.minecraftRates?.find(s=>s.id===id)?.scope)],
["launch",["packs", "builds", "design", "web", "bots"],"Server Launch",t("Подготовим спавн, страницу входа и Discord для первых игроков. Свяжем оформление сервера и сайта.","Give your first players a spawn, a join page and a Discord application channel with matching visuals."), ...["packs", "builds", "design", "web", "bots"].map(id=>window.minecraftRates?.find(s=>s.id===id)?.scope)],
["network",["infra", "packs", "plugins-custom"],"Network",t("Подготовим первый режим сети, настроим бэкап мира и напишем механику под Paper. Число узлов и маршруты Velocity уточним до оценки.","Set up the first network mode, world backups and a Paper mechanic. We scope additional nodes and Velocity routing separately."), ...["infra", "packs", "plugins-custom"].map(id=>window.minecraftRates?.find(s=>s.id===id)?.scope)],
["modded",["mods", "packs", "launchers"],"Modded",t("Согласуем загрузчик и версии модов. Подготовим сервер и профиль для запуска сборки на Windows.","Agree on loader and mod versions and prepare the server and a Windows launcher profile."), ...["mods", "packs", "launchers"].map(id=>window.minecraftRates?.find(s=>s.id===id)?.scope)],
["identity",["design", "marketing"],"Brand Identity",t("Оформим иконку и подготовим план публикаций. Логотип, баннеры и гайд по стилю оценим по списку носителей.","Pair a server icon with launch content. Logos, banners and brand guidelines are scoped by format."), ...["design", "marketing"].map(id=>window.minecraftRates?.find(s=>s.id===id)?.scope)],
["visual",["textures", "models", "design"],"Visual Pack",t("Подготовим иконки и модель предмета в одной стилистике. Уточним версию клиента и формат ресурспака.","Match item icons and a model to the same style and agree on the client version and pack format."), ...["textures", "models", "design"].map(id=>window.minecraftRates?.find(s=>s.id===id)?.scope)],
["media",["video", "design", "marketing"],"Media Launch",t("Смонтируем тизер из ваших записей и распланируем публикации на неделю открытия.","Cut a teaser from your footage and schedule content for launch week."), ...["video", "design", "marketing"].map(id=>window.minecraftRates?.find(s=>s.id===id)?.scope)],
["platform",["web", "forums", "bots"],"Web Platform",t("Игрок найдёт инструкцию на сайте, правила на форуме и подаст заявку через Discord. Магазин и кабинет оценим отдельно.","Connect a join page, community forum and Discord applications. Store and account features are quoted separately."), ...["web", "forums", "bots"].map(id=>window.minecraftRates?.find(s=>s.id===id)?.scope)],
["update",["gamedesign", "plugins-custom", "video", "design"],"Season Update",t("Согласуем правила сезона, напишем стартовый квест и подготовим короткий анонс.","Define season rules, implement the first quest and edit a short announcement."), ...["gamedesign", "plugins-custom", "video", "design"].map(id=>window.minecraftRates?.find(s=>s.id===id)?.scope)],
["release",["audit", "qa", "performance"],"Pre-Launch QA",t("На тестовой копии проверим роли и игровой сценарий. Разберём замедление сервера и составим план исправлений.","Review permissions and test one player journey on staging. Investigate a slowdown and prioritise fixes."), ...["audit", "qa", "performance"].map(id=>window.minecraftRates?.find(s=>s.id===id)?.scope)],
["full",["gamedesign", "packs", "plugins-custom", "builds", "design", "web", "video", "qa"],"Full Production",t("От правил режима до тестового открытия. Здесь собран минимальный состав. Объём контента и график запуска согласуем в брифе.","From game rules to a test launch. This is the minimum scope. We agree on content volume and launch dates in the brief."), ...["gamedesign", "packs", "plugins-custom", "builds", "design", "web", "video", "qa"].map(id=>window.minecraftRates?.find(s=>s.id===id)?.scope)],
["partner",["support", "infra", "performance"],"Technical Partner",t("Начнём с обновления на тестовой копии, бэкапа и разбора производительности. Ежемесячное сопровождение рассчитываем по часам.","Start with a staging update, backup and performance review. Ongoing monthly support is quoted by hours."), ...["support", "infra", "performance"].map(id=>window.minecraftRates?.find(s=>s.id===id)?.scope)]  ], biz: [
    ['brand',['brand','landing'],
      t('Запуск бренда','Brand launch'),
      t('Если вы открываете дело и уже знаете, что предложить клиентам, соберём из ваших материалов сайт и оформим его в новом фирменном стиле.', 'If you know what you want to offer customers, we’ll turn your material into a landing page with a new visual identity.'),
      t('Один вариант логотипа, палитра и шрифты','One logo design, colour palette and font selection'),
      t('Адаптивный лендинг до шести разделов','A responsive landing page with up to six sections'),
      t('Форма заявки на почту и публикация на вашем хостинге','Enquiries sent to your inbox and deployment on your hosting')],
    ['shop',['shop','qa'],
      t('Первые заказы','First online orders'),
      t('Подойдёт, если менеджер подтверждает заказ и договаривается об оплате лично. Соберём магазин на готовой платформе и проверим путь от выбора товара до письма менеджеру.', 'For shops where a manager confirms each order and arranges payment directly. We’ll set up a storefront on an existing platform and test the order flow through to the confirmation email.'),
      t('Каталог до десяти товаров и корзина','Up to ten products and a shopping cart'),
      t('Оформление заказа без онлайн-оплаты','Checkout without online payment'),
      t('До пяти проверок в двух браузерах и отчёт','Up to five test scenarios in two browsers and a report')],
    ['sales',['crm','automation','dashboard'],
      t('Учёт продаж','Sales tracking'),
      t('Чтобы менеджеры видели следующий шаг по каждой сделке, настроим вашу CRM и автоматизируем одну повторяющуюся задачу. Для руководителя соберём отчёт по готовой таблице.', 'We’ll configure your CRM so the team knows the next step for each deal, automate one routine task and build a sales report from your spreadsheet.'),
      t('Одна воронка до семи этапов и два напоминания','One pipeline with up to seven stages and two reminders'),
      t('Один сценарий автоматизации из трёх действий','One automated workflow with three actions'),
      t('Панель с фильтром по датам и шестью показателями','A dashboard with a date filter and up to six metrics')],
    ['review',['audit','technical','seo'],
      t('Разбор сайта','Website review'),
      t('Если на сайт заходят, а заявок мало, проверим, где клиент может запутаться. Измерим скорость загрузки и выясним, доступны ли страницы для поиска.', 'If visitors rarely get in touch, we’ll look for obstacles along the enquiry journey, measure page speed and check whether search engines can index your content.'),
      t('Один путь клиента на телефоне и компьютере','One customer journey on mobile and desktop'),
      t('Технический отчёт по трём страницам','Technical report for three pages'),
      t('Поисковые запросы, заголовки и описания для пяти страниц','Target keywords, titles and descriptions for five pages')]
  ]};
  const legacy = [['season',['design','video','web'],
      t('Анонс сезона','Season announcement'),
      t('Дайте нам записи с сервера, дату старта и правила. Подготовим ролик для публикации и страницу, где игроки найдут всё для входа.', 'Send us your footage, launch date and rules. We’ll cut a teaser and build a page where players can find out how to join.'),
      t('Иконка сервера в двух размерах','Server icon in two sizes'),
      t('Монтаж тизера до 15 секунд из ваших записей','A teaser of up to 15 seconds edited from your footage'),
      t('Страница до пяти разделов с адресом сервера и ссылкой на Discord','A page with up to five sections, server address and Discord link')],
    ['quest',['plugins-custom','qa'],
      t('Первый квест','First quest'),
      t('Напишем плагин для Paper с одним заданием. Вы сможете сами менять цель и награду в настройках. Отдельно проверим прохождение квеста на вашей сборке.', 'We’ll write a Paper plugin for a single quest. You can edit the objective and reward in the config. We’ll also play through the quest on your build.'),
      t('Наш плагин, конфигурация и список прав','Our plugin, configuration file and permissions list'),
      t('Сохранение прогресса и защита от повторной награды','Saved progress and one-time rewards'),
      t('Отчёт по одному прохождению на вашей версии сервера','A test report for one run on your server version')],
];
  const get = (group,key) => packs[group].find(p=>p[0]===key) || (group==='mc' && legacy.find(p=>p[0]===key));
  const match = (group,ids) => packs[group].find(p=>p[1].length===ids.length && p[1].every(id=>ids.includes(id)))?.[2] || '';
  window.rivetPacks = {get,match,packs};
  const root = document.querySelector('#bundles');
  if(!root) return;
  const grid=root.querySelector('.bundle-list');
  // Only service ids enter the share link. Descriptions, contact details
  // and form fields remain in the visitor's tab.
  const search=new URLSearchParams(location.search);
  const tabs=[...root.querySelectorAll('button[data-tab]')];
  const available=tabs.length?['mc','biz']:[root.dataset.group];
  let group=available.find(g=>get(g,search.get('kit')))||root.dataset.group;
  const presets={mc:'survival',biz:'brand'};
  const selections=new Map();
  const linked=get(group,search.get('kit'));
  if(linked){
    presets[group]=linked[0];
    const valid=linked[1].filter(id=>search.get('items')?.split(',').includes(id));
    if(valid.length)selections.set(linked[0],new Set(valid));
  }
  const compact=matchMedia('(prefers-reduced-motion: reduce)');
  const fmt=(value,currency)=>currency==='rub'?value.toLocaleString('ru-RU')+' ₽':(ru?value+' €':'€'+value);
  const main=ru?'rub':'eur', alt=ru?'eur':'rub';
  const from=t('от ','from ');
  const getRates=ids=>ids.map(id=>(group==='mc'?window.minecraftRates:window.businessServices).find(s=>s.id===id));
  const sum=(rates,c)=>rates.reduce((n,r)=>n+r[c],0);
  const copy=t('Ссылка на расчёт','Copy estimate link');
  const svg='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">';
  const linkIcon=svg+'<path d="m9 15 6-6m-7 2-3 3a4.25 4.25 0 0 0 6 6l3-3m-4-10 3-3a4.25 4.25 0 0 1 6 6l-3 3"/></svg>';
  const listTitle=t('Выберите пакет','Choose a package');
  const subtitle=t('Отметьте нужные услуги. Круг показывает долю каждой в общей цене. Расчётом можно поделиться по ссылке.','Choose the services you need. The ring shows how much each one costs as a share of the total. Copy the link to share your estimate.');
  root.querySelector('.bundle-top p').textContent=subtitle;
  grid.className='mixer';
  grid.innerHTML=`<div class="presets" role="group" aria-label="${listTitle}"></div>
    <div class="mix-body">
      <div class="mix-header">
        <div class="dial"><svg viewBox="-110 -110 220 220" aria-hidden="true"></svg>
          <div aria-live="polite" aria-atomic="true"></div></div>
        <div class="mix-copy"><h3></h3><p></p></div>
      </div>
      <div class="mix-options"></div>
      <div class="mix-cta">
        <button class="share-estimate">${linkIcon}<span>${copy}</span></button>
        <a>${t('К брифу','Open brief')} <span aria-hidden="true">↗</span></a>
      </div>
      <div class="mix-notice" role="status"></div>
    </div>`;
  const el=sel=>grid.querySelector(sel);
  const dial=el('.dial svg'),options=el('.mix-options'),next=el('.mix-cta a'),share=el('.share-estimate');
  const colors=['var(--signal)','var(--second)','var(--third)','#6492bb','#809fb8','#416982','#537baf','#6da0a9'];
  const ticks=Array.from({length:120},(_,i)=>{
    const line=document.createElementNS('http://www.w3.org/2000/svg','path');
    line.setAttribute('transform','rotate('+(i*3)+')');
    line.setAttribute('d','M0 -79V-102');
    line.setAttribute('stroke-width',3.24);
    dial.append(line);return line;
  });
  let active,rates,picked,flash,token=0;
  // A changed package is a custom selection. Only fully intact packages
  // are passed to the estimators as named presets.
  function syncLanguage(){
    const language=document.querySelector('a.switch');
    if(language)language.search=location.hash==='#bundles'&&picked.size?shareURL().search:'';
  }
  window.addEventListener('hashchange',syncLanguage);
  function showPreset(key){
    presets[group]=key;
    active=get(group,key);
    const [,ids,,, ...parts]=active;
    rates=getRates(ids);
    if(!selections.has(key))selections.set(key,new Set(ids));
    picked=selections.get(key);
    for(const button of grid.querySelectorAll('[data-kit]'))button.setAttribute('aria-pressed',String(button.dataset.kit===key));
    const bullets=ids.length===parts.length ? parts : key==='brand'
      ? [parts[0],parts.slice(1).join('. ')] : [parts.slice(0,2).join('. '),parts[2]];
    options.innerHTML=rates.map((service,i)=>`<label class="mix-option" style="--swatch:${colors[i]}">
        <input type="checkbox" value="${service.id}" ${picked.has(service.id)?'checked':''}>
        <span class="mix-tick" aria-hidden="true">${svg}<path d="m5 12 4 4L19 6"/></svg></span>
        <span><b>${service.name||service[ru?'ru':'en'].name}</b><small>${bullets[i]}</small></span>
        <strong>${fmt(service[main],main)}</strong></label>`).join('');
    for(const [index,row] of [...options.children].entries()){
      const highlight=()=>{ for(const tick of ticks)tick.classList.toggle('lit',tick.index===index); };
      const clear=()=>{ for(const tick of ticks)tick.classList.remove('lit'); };
      row.onpointerenter=highlight;row.onpointerleave=clear;
      row.addEventListener('focusin',highlight);row.addEventListener('focusout',clear);
    }
    if(!compact.matches)el('.mix-copy').animate([{opacity:.25,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:245,easing:'ease-out'});
    update();
  }
  function update(){
    token++;
    const included=rates.filter(s=>picked.has(s.id));
    const total=sum(included,main);
    const changed=included.length!==rates.length;
    el('.mix-copy h3').textContent=changed?t('Ваш набор услуг','Your selection'):active[2];
    el('.mix-copy p').textContent=changed?t('Считаем только отмеченные услуги. Если нужно что-то ещё, добавьте это в брифе.','The price covers the checked services. You can add other requests in the brief.'):active[3];
    const display=el('.dial div');
    display.innerHTML=total?`<strong>${from}${fmt(total,main)}</strong><small>${t('или от ','or from ')}${fmt(sum(included,alt),alt)}</small>`:t('Выберите услуги','Select services');
    let index=0,threshold=0;
    for(const [i,tick] of ticks.entries()){
      while(index<rates.length&&threshold<=(i+.5)*total/ticks.length){
        const rate=rates[index++];
        if(picked.has(rate.id))threshold+=rate[main];
      }
      const color=total?colors[index-1]:'var(--line)';
      if(tick.getAttribute('stroke')!==color&&!compact.matches){
        tick.animate([{opacity:.22},{opacity:1}],{duration:230,delay:i*1.35,fill:'backwards'});
      }
      tick.index=total?index-1:-1;tick.setAttribute('stroke',color);tick.classList.remove('lit');
    }
    next.dataset.bundle=active[0];
    const mc=group==='mc';
    const dest=(mc?'builder':'business')+(ru?'':'-en')+'.html';
    const params=picked.size===rates.length?'pack='+active[0]:'service='+included.map(i=>i.id).join(',');
    next.dataset.services=included.map(i=>i.id).join(',');
    if(total)next.href=dest+'?'+params+(mc?'':'#estimate');
    else next.removeAttribute('href');
    next.setAttribute('aria-disabled',String(!total));
    share.disabled=!total;
    clearTimeout(flash);share.querySelector('span').textContent=copy;
    el('.mix-notice').textContent=!total?t('Выберите хотя бы одну услугу.','Choose at least one service.'):
      (root.dataset.group==='biz'?t('Выбранные услуги заменят текущую смету.','This will replace your current estimate.'):'');
    syncLanguage();
  }
  function shareURL(){
    const url=new URL(location.href);
    url.search='';
    url.searchParams.set('kit',active[0]);
    url.searchParams.set('items',rates.filter(item=>picked.has(item.id)).map(item=>item.id).join(','));
    url.hash='bundles';return url;
  }
  options.onchange=e=>{
    if(e.target.checked)picked.add(e.target.value);else picked.delete(e.target.value);
    update();
  };
  share.onclick=async()=>{
    const link=shareURL().href,version=token;
    try{
      await navigator.clipboard.writeText(link);
      if(version!==token)return;
      const label=share.querySelector('span');label.textContent=t('Скопировано','Copied');
      clearTimeout(flash);flash=setTimeout(()=>label.textContent=copy,2200);
    }catch{
      if(version!==token)return;
      const input=document.createElement('input');input.value=link;input.readOnly=true;
      input.setAttribute('aria-label',copy);el('.mix-notice').replaceChildren(input);input.select();
    }
  };
  function render(newGroup){
    group=newGroup;grid.dataset.kind=group;
    el('.presets').innerHTML=packs[group].map(([key,ids,title],i)=>{
      const all=getRates(ids);
      return `<button data-kit="${key}"><span class="order">${String(i+1).padStart(2,"0")}</span><span>${title}<small>${from}${fmt(sum(all,main),main)} · ${from}${fmt(sum(all,alt),alt)}</small></span>${svg}<path d="M4 12h16m-6-6 6 6-6 6"/></svg></button>`;
    }).join('');
    grid.querySelectorAll('[data-kit]').forEach(btn=>btn.onclick=()=>showPreset(btn.dataset.kit));
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(group===b.dataset.tab)));
    showPreset(presets[group]);
  }
  tabs.forEach(b=>b.onclick=()=>render(b.dataset.tab));
  render(group);
})();
