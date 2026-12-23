(() => {
  'use strict';
  const root = document.getElementById('builder');
  if (!root) return;
  const ru = document.documentElement.lang === 'ru';
  const t = (a,b) => ru ? a : b;
  const find = id => root.querySelector('#rb-'+id);
  const fields = name => [...root.querySelectorAll('input[name="'+name+'"]')];
  const choices = name => fields(name).filter(el => el.checked).map(el => el.value);
  const icons = {
    next:'M4 12h16m-7-7 7 7-7 7', back:'M20 12H4m7-7-7 7 7 7', check:'M4 12l5 5L20 6',
    copy:'M8 8h13v13H8zM16 5V3H3v13h2', save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
    clock:'M12 7v5l3 2M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0',
    external:'M5 19 19 5M6 5h13v13', edit:'M15 5l4 4M4 20l5-1L21 7l-4-4L5 15z'
  };
  const icon = key => '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>';
  const picture = n => '<span aria-hidden="true" class="rb-art" style="background-position:'+ (n%3*50)+'% '+(Math.floor(n/3)*100/3)+'%"></span>';
  // Same independent RUB and EUR rates as the service sheets. Days are indicative only.
  const services = [
    ['packs',t('Сборка сервера','Server setup'),9900,150,5,5],
    ['plugins-custom',t('Плагины Rivetmint','Rivetmint plugins'),3900,60,2,2],
    ['mods',t('Моды','Mods'),6500,100,3,4],
    ['launchers',t('Лаунчер','Launcher'),15900,250,6,6],
    ['design',t('Дизайн','Design'),2200,35,1,1],
    ['video',t('Видео и анимация','Video & animation'),4900,75,2,0],
    ['web',t('Сайт','Website'),11900,180,5,3],
    ['forums',t('Форум','Forum'),7900,120,4,7],
    ['bots',t('Discord-бот','Discord bot'),5500,85,3,11],
    ['performance',t('Оптимизация','Performance'),4500,70,2,10],
    ['audit',t('Аудит защиты','Security review'),5200,80,2,8],
    ['qa',t('Тестирование','Testing & QA'),3200,50,2,9]
  ].map(([id,name,rub,eur,days,art])=>({id,name,rub,eur,days,art}));
  const query = new URLSearchParams(location.search);
  const concepts = ['Frostveil','Aetheria','Blackstone','Bloomcraft','NEXUS'];
  const preset = concepts.find(c=>c.toLowerCase()===(query.get('concept')||'').toLowerCase());
  const ids = query.getAll('service').flatMap(s=>s.split(','));
  const preselected = services.filter(s=>ids.includes(s.id)).map(s=>s.id);
  if (!preselected.length) preselected.push('packs');
  const modeNames = ['Survival / SMP','SkyBlock','RPG','PvP / '+t('Анархия','Anarchy'),t('Мини-игры','Minigames'),t('Сервер с модами','Modded'),t('Сеть серверов','Server network'),t('Другой формат','Other')];
  const modes = {Frostveil:2,Aetheria:1,Blackstone:3,Bloomcraft:0,NEXUS:5};
  const unspecified = t('Пока не знаю','Undecided');
  const mechanics = [
    t('Квесты','Quests'),t('Экономика','Economy'),t('Аукцион','Auction'),t('Кланы','Clans'),t('Территории','Land claims'),t('Классы и навыки','Classes & skills'),
    t('Арены','Arenas'),t('События','Events'),t('Игровые меню','Game menus'),t('Рейтинги','Leaderboards')
  ];
  const steps = [t('Проект','Project'),t('Услуги','Services'),t('Детали','Details'),t('ТЗ','Brief')];
  const currency = (rub,eur) => {
    const r = rub.toLocaleString('ru-RU')+' ₽', e = '€'+eur.toLocaleString('en-US');
    return ru ? ['от '+r,'от '+eur+' €'] : ['From '+e,'from '+r];
  };
  const options = (list,chosen) => list.map(str=>'<option'+(str===chosen?' selected':'')+'>'+str+'</option>').join('');
  const selected = id => preselected.includes(id);
  const serviceOnly = !selected('packs');
  const mark = '<span class="rb-mark">'+icon('check')+'</span>';
  const go = n => '<div class="rb-controls">'+(n?'<button type="button" class="rb-prev" data-step="'+(n-1)+'">'+icon('back')+t('Назад','Back')+'</button>':'')+
    '<button type="button" class="btn rb-next" data-step="'+(n+1)+'">'+(n===2?t('Составить ТЗ','Create brief'):t('Далее','Continue'))+icon('next')+'</button></div>';
  function mode(name,title,subtitle,pic) {
    return '<label class="rb-choice rb-kind"><input type="radio" name="rb-kind" value="'+name+'" '+((name==='custom')===serviceOnly?'checked':'')+'>'+picture(pic)+'<span><b>'+title+'</b><small>'+subtitle+'</small></span>'+mark+'</label>';
  }
  root.innerHTML = `
    <div class="rb-form">
      <ol class="rb-steps">${steps.map((title,i)=>`<li><button type="button" data-step="${i}"><span>${i+1}</span>${title}</button></li>`).join('')}</ol>
      <section class="rb-page">
        <h2 tabindex="-1">${t('Что будем создавать?','What are we building?')}</h2>
        <p>${t('Выберите формат проекта. На следующем шаге можно уточнить набор услуг.','Choose a starting point. You can adjust the services on the next step.')}</p>
        <fieldset class="rb-group rb-kinds"><legend class="rb-sr">${t('Формат проекта','Project type')}</legend>
          ${mode('server',t('Сервер под ключ','Complete server'),t('Начать с готовой сборки','Start with a server setup'),5)}
          ${mode('custom',t('Отдельные услуги','Individual services'),t('Выбрать нужные работы','Pick just what you need'),1)}
        </fieldset>
        <div class="rb-grid">
          <label>${t('Название проекта','Project name')}<input id="rb-name" maxlength="48" autocomplete="off" placeholder="${t('Необязательно','Optional')}"></label>
          <label>${t('Игровой режим','Game mode')}<select id="rb-mode">${options([unspecified,...modeNames],preset?modeNames[modes[preset]]:unspecified)}</select></label>
          <label>${t('Версия Minecraft','Minecraft version')}<input id="rb-version" list="rb-versions" maxlength="32" placeholder="${t('Например, 1.21.11','e.g. 1.21.11')}" autocomplete="off"></label>
          <label>${t('Пиковый онлайн','Peak players')}<select id="rb-online">${options([unspecified,t('До 30','Up to 30'),'31–100','101–300','301–1 000','1 000+'])}</select></label>
        </div>
        <datalist id="rb-versions">${options(['1.21.11','1.21.4','1.21.1','1.20.1','1.16.5'])}</datalist>
        ${go(0)}
      </section>
      <section class="rb-page" hidden>
        <h2 tabindex="-1">${t('Какие услуги нужны?','Which services do you need?')}</h2>
        <p>${t('Можно выбрать несколько направлений. Все плагины для сборок пишем сами.','Pick as many categories as you need. We write all plugins in-house.')}</p>
        <p class="rb-alert" id="rb-error" role="alert" hidden>${t('Выберите хотя бы одну услугу, чтобы продолжить.','Select at least one service to continue.')}</p>
        <fieldset class="rb-group rb-list" id="rb-list"><legend class="rb-sr">${t('Услуги','Services')}</legend>
          ${services.map(s=>`<label class="rb-choice rb-service"><input type="checkbox" name="rb-service" value="${s.id}" ${selected(s.id)?'checked':''}>${picture(s.art)}<span><b>${s.name}</b><small>${currency(s.rub,s.eur).join(' · ')}</small></span>${mark}</label>`).join('')}
        </fieldset>
        ${go(1)}
      </section>
      <section class="rb-page" hidden>
        <h2 tabindex="-1">${t('Детали проекта','Project details')}</h2>
        <p>${t('Отметьте пожелания для команды. Дополнительные механики и поддержку оценим отдельно.','Add preferences for the team. Extra mechanics and support are priced separately.')}</p>
        <fieldset class="rb-group" id="rb-mechanic-group">
          <legend>${t('Игровые механики','Game mechanics')}</legend>
          <div class="rb-tags">${mechanics.map(m=>`<label class="rb-choice"><input type="checkbox" name="rb-mechanic" value="${m}">${mark}${m}</label>`).join('')}</div>
        </fieldset>
        <div class="rb-grid">
          <label>${t('Стиль из портфолио','Portfolio style')}<select id="rb-style">${options([t('Свой вариант','My own style'),...concepts],preset)}</select></label>
          <label>${t('Желаемый срок','Target date')}<input id="rb-date" maxlength="45" placeholder="${t('Гибкий','Flexible')}"></label>
          <label class="rb-full">${t('Задачи, материалы и пожелания','Goals, assets and references')}
            <textarea id="rb-notes" maxlength="520" rows="4" placeholder="${t('Что уже есть? Какой результат нужен? Добавьте ссылки на примеры.','What do you have already? Describe the result you need and include reference links.') }"></textarea>
          </label>
        </div>
        <label class="rb-choice rb-care"><input type="checkbox" id="rb-care">${mark}${t('Интересует ежемесячное сопровождение','Interested in ongoing monthly support')}</label>
        <small>${t('Не указывайте пароли или токены. Текст остаётся в этой вкладке.','Do not include passwords or tokens. The text stays in this tab.')}</small>
        ${go(2)}
      </section>
      <section class="rb-page" hidden>
        <h2 tabindex="-1">${t('Техническое задание','Your project brief')}</h2>
        <p>${t('Проверьте текст, скопируйте его и отправьте команде в Discord. Автоматической отправки нет.','Check your draft, copy it and send it to the team on Discord. Nothing is sent automatically.')}</p>
        <textarea id="rb-result" readonly rows="13" aria-label="${t('Черновик ТЗ','Draft project brief')}"></textarea>
        <div class="rb-share">
          <button type="button" id="rb-copy" class="btn">${icon('copy')}${t('Скопировать','Copy brief')}</button>
          <button type="button" id="rb-save" class="rb-save">${icon('save')}${t('Скачать TXT','Download TXT')}</button>
          <a id="rb-discord" href="https://discord.gg/U5yGSvmCv" rel="noopener noreferrer" target="_blank">Discord ${icon('external')}</a>
        </div>
        <div id="rb-feedback" role="status"></div>
        <div class="rb-controls">
          <button type="button" class="rb-prev" data-step="2">${icon('edit')}${t('Изменить ТЗ','Edit brief')}</button>
          <button type="button" id="rb-reset">${t('Начать заново','Start over')}</button>
        </div>
        <div class="rb-reset-box" id="rb-confirm" hidden>
          <p>${t('Очистить выбранные работы и введённые данные?','Clear selected work and all your entries?')}</p>
          <button type="button" id="rb-keep">${t('Отмена','Cancel')}</button>
          <button type="button" id="rb-clear">${t('Очистить','Clear')}</button>
        </div>
      </section>
    </div>
    <div class="rb-bill">
      <div class="rb-tile">
        <h2>${t('Ориентир по проекту','Project estimate')}</h2>
        <div id="rb-total" role="status" aria-atomic="true"></div>
      </div>
      <div class="rb-lines" id="rb-lines"></div>
      <details class="rb-method">
        <summary>${t('Как рассчитана оценка','How estimates work')}</summary>
        <p>${t('Складываем стартовые цены выбранных услуг по отдельным тарифам в ₽ и €. Срок — ориентир для базовых работ при последовательном выполнении. Сложность механик, онлайн, дополнительные версии и сопровождение обсудим отдельно. Итоговую смету и график согласуем до старта.','We add the starting rates of your selected services using separate EUR and RUB prices. Timing assumes basic tasks completed in sequence. We quote game features, scale, extra versions and support separately. We agree on the final price and schedule before work begins.')}</p>
      </details>
    </div>`;
  const discord = document.querySelector('header a[href^="https://discord.gg/"]');
  if (discord) find('discord').href = discord.href;
  let step = 0;
  let reached = 0;
  const current = () => {
    const active = choices('rb-service');
    return services.filter(s => active.includes(s.id));
  };
  const gamePlan = () => choices('rb-service').some(id => ['packs','mods','plugins-custom'].includes(id));
  function estimate() {
    const list = current();
    const sum = key => list.reduce((n,s)=>n+s[key],0);
    const low = sum('days');
    const prices = currency(sum('rub'),sum('eur'));
    const timing = t('Рабочих дней','Workdays')+' · '+low+'–'+Math.ceil(low*1.7);
    return {list,prices,timing};
  }
  function update() {
    const {list,prices,timing} = estimate();
    find('total').innerHTML = list.length
      ? '<strong>'+prices[0]+'</strong><span>'+t('или ','or ')+prices[1]+'</span><small>'+icon('clock')+timing+'</small>'
      : '<span>'+t('Выберите услуги для расчёта','Choose services to estimate')+'</span>';
    const lines = find('lines');
    lines.hidden = !list.length;
    lines.innerHTML = list.map(s => '<div><span>'+s.name+'</span><b>'+currency(s.rub,s.eur)[0]+'</b></div>').join('');
    find('mechanic-group').hidden = !gamePlan();
    if (list.length) find('error').hidden = true;
  }
  const value = id => find(id).value.trim();
  function draft() {
    const {list,prices,timing} = estimate();
    const lines = [t('ТЗ для Rivetmint Studio','Rivetmint Studio project brief')];
    const add = (title, text) => {if (text) lines.push(title+' — '+text);};
    add(t('Проект','Project'), value('name'));
    add(t('Режим','Mode'), value('mode'));
    add('Minecraft',value('version') || unspecified);
    add(t('Пиковый онлайн','Peak players'),value('online'));
    lines.push('');
    add(t('Услуги','Services'),list.map(s=>s.name).join(', '));
    if (gamePlan()) add(t('Механики','Mechanics'),choices('rb-mechanic').join(', '));
    if (find('style').selectedIndex) add(t('Стиль','Style'),value('style'));
    if (find('care').checked) lines.push(t('Нужна оценка ежемесячной поддержки.','Please quote monthly support.'));
    add(t('Желаемый срок','Target date'),value('date'));
    if (value('notes')) lines.push('',value('notes'));
    lines.push('',t('Предварительно для базовых работ','Indicative base scope'),prices.join(t(' или ',' or ')),timing,
      t('Прошу уточнить полную стоимость и сроки с учётом всех пожеланий.','Please confirm pricing and timing for the full request.'));
    find('result').value = lines.join('\n');
    find('feedback').textContent = '';
    find('confirm').hidden = true;
  }
  const pages = [...root.querySelectorAll('.rb-page')];
  function navigate(to,initial=false) {
    const invalid = to>1 && !current().length;
    step = invalid ? 1 : to;
    reached = Math.max(step,reached);
    pages.forEach((page,i)=>page.hidden=i!==step);
    root.querySelectorAll('.rb-steps button').forEach((btn,i)=>{
      btn.disabled=i>reached+1;
      btn.classList.toggle('rb-done',i<step);
      if (i===step) btn.setAttribute('aria-current','step');
      else btn.removeAttribute('aria-current');
    });
    update();
    find('error').hidden = !invalid;
    if (step===3) draft();
    if (!initial) {
      const target = invalid ? fields('rb-service')[0] : pages[step].querySelector('h2');
      target.focus({preventScroll:true});
      const top = root.getBoundingClientRect().top;
      if (top<78 || top>innerHeight*.45) root.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  root.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>navigate(Number(btn.dataset.step)));
  root.addEventListener('change',ev=>{
    const ctrl=ev.target;
    if (ctrl.name==='rb-kind') fields('rb-service')[0].checked = ctrl.value==='server';
    if (ctrl.name==='rb-service') fields('rb-kind')[selectedPack()?0:1].checked=true;
    if (ctrl.name==='rb-kind' || ctrl.name==='rb-service') update();
  });
  const selectedPack = () => choices('rb-service').includes('packs');
  find('copy').onclick = async () => {
    const result=find('result');
    try {
      await navigator.clipboard.writeText(result.value);
      find('feedback').textContent=t('ТЗ скопировано','Brief copied');
    } catch {
      result.focus();
      result.select();
      find('feedback').textContent=t('Текст выделен. Выберите «Копировать».','Text selected. Choose Copy.');
    }
  };
  find('save').onclick = () => {
    const url = URL.createObjectURL(new Blob(['\uFEFF',find('result').value],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='Rivetmint-Brief-'+(ru?'RU':'EN')+'.txt';
    root.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  };
  find('reset').onclick = () => {find('confirm').hidden=false;find('keep').focus();};
  find('keep').onclick = () => {find('confirm').hidden=true;find('reset').focus();};
  find('clear').onclick = () => {
    root.querySelectorAll('input,textarea,select').forEach(el=>{
      if (el.tagName==='SELECT') el.selectedIndex=0;
      else if (['checkbox','radio'].includes(el.type)) el.checked = ['packs','server'].includes(el.value);
      else el.value='';
    });
    const clean=new URL(location.href);
    ['service','concept'].forEach(param=>clean.searchParams.delete(param));
    if (/^https?:$/.test(location.protocol)) history.replaceState(null,'',clean);
    reached=0;
    navigate(0);
  };
  navigate(0,true);
})();
