(() => {
  const root = document.getElementById('portfolio');
  if (!root) return;
  const ru = document.documentElement.lang === 'ru';
  const t = (a,b) => ru ? a : b;
  const concept = t('Концепт','Concept');
  const projects = [
    {
      name:'Frostveil', kind:t('Зимняя RPG','Winter RPG'),
      accent:'#94edff', base:'#092040', bright:'#e8fbff',
      title:t('За гранью льда','Beyond the ice'),
      text:t('Гильдии исследуют северные руины и собирают реликвии. Грани ледяного кристалла повторяются в эмблеме и рамках снаряжения. Бирюзовый свет отмечает активные задания.','Guilds explore northern ruins in search of relics. Ice facets shape the crest and equipment frames. Turquoise light marks active quests.'),
      event:t('Экспедиция в Ледяной склеп','Expedition to the Frozen Crypt'),
      menu:t('Дневник искателя','Expedition journal'),
      items:t(['Реликвии','Снаряжение','Карта севера','Задания'],['Relics','Equipment','North map','Quests']),
      symbols:['gem','sword','compass','book'],
      logo:'<path d="M32 1 43 23 32 56 21 23Z" fill="currentColor"/><path d="m32 1 2 24-13-2ZM32 56 34 25l9-2Z" fill="white"/><path d="m4 13 14 9 10 32L9 37l10 3Zm56 0-14 9-10 32 19-17-10 3Z" fill="currentColor"/><path d="m11 10 10 4-2 5-6-4Zm42 0-10 4 2 5 6-4ZM25 56l7 3 7-3-7 7Z" fill="#fff"/>'
    },
    {
      name:'Aetheria', kind:t('Небесный SkyBlock','Fantasy SkyBlock'),
      accent:'#ffe199', base:'#301e58', bright:'#fff2d6',
      title:t('Остров над облаками','An island above the clouds'),
      text:t('Игроки растят свой остров и прокладывают воздушные маршруты. В центре знака парит золотое зерно. Крылья и тонкие дуги связывают карту мира с меню перелётов.','Players grow a floating island and chart routes through the sky. A golden seed floats at the center of the crest. Wings and fine arcs connect the world map with the flight menu.'),
      event:t('Полёт в Золотые сады','Flight to the Golden Gardens'),
      menu:t('Небесный атлас','Sky atlas'),
      items:t(['Мой остров','Перелёты','Торговля','Испытания'],['My island','Flights','Trading','Trials']),
      symbols:['leaf','compass','coin','gem'],
      logo:'<path d="M32 2 34 9 41 11 34 13 32 20 30 13 23 11 30 9Z" fill="#fff"/><path d="M1 14 23 23 29 47 15 42 11 36 22 38 8 31 5 25 21 30 3 20ZM63 14 41 23 35 47 49 42 53 36 42 38 56 31 59 25 43 30 61 20ZM32 20 38 30 32 48 26 30Z" fill="currentColor"/><path d="M14 46 32 52 50 46 32 62Z" fill="currentColor"/><path d="M32 20 32 48 26 30ZM14 46 32 52 32 62Z" fill="#fff"/>'
    },
    {
      name:'Blackstone', kind:t('Анархия и PvP','Anarchy & PvP'),
      accent:'#ff8a50', base:'#241117', bright:'#ffedda',
      title:t('Забери чужой трон','Claim the throne'),
      text:t('Кланы воюют за крепости в вулканической долине. Острые углы и контур бастиона объединяют знак и интерфейс. Цвет лавы выделяет события на карте и начало осады.','Clans fight for strongholds in a volcanic valley. Angular edges and a bastion silhouette carry from the mark into the interface. Lava orange signals map events and active sieges.'),
      event:t('Осада Чёрной цитадели','Siege of the Black Citadel'),
      menu:t('Штаб клана','Clan headquarters'),
      items:t(['Арсенал','Осады','Казна','Хроника'],['Armory','Sieges','Treasury','Chronicle']),
      symbols:['sword','compass','coin','book'],
      logo:'<path d="M5 8 16 15 16 23 24 26 24 12 32 3 40 12 40 26 48 23 48 15 59 8 55 42 43 52 45 34 33 40 19 34 21 52 9 42Z" fill="currentColor"/><path d="M24 12 32 3V31L24 26ZM5 8 16 15V23L9 20ZM59 8 48 15V23L56 20Z" fill="#fff"/><path d="M25 42 32 46 39 42 36 57 32 62 28 57Z" fill="currentColor"/>'
    },
    {
      name:'Bloomcraft', kind:t('Уютное выживание','Cozy survival'),
      accent:'#b9f1a4', base:'#123432', bright:'#fff7db',
      title:t('Здесь растут города','Watch a town grow'),
      text:t('На мирном сервере соседи вместе обустраивают долину. Пиксельный цветок, мягкие углы и оттенки листвы переходят с главной страницы в книгу поселения.','Neighbors build a valley together on a peaceful server. The pixel flower, rounded corners and leafy tones carry from the home page into the village journal.'),
      event:t('Праздник первого урожая','First harvest festival'),
      menu:t('Книга поселения','Village journal'),
      items:t(['Сад','Ярмарка','Поселения','Поручения'],['Garden','Market','Towns','Errands']),
      symbols:['leaf','coin','compass','book'],
      logo:'<path d="M25 2H39V10H50V23H43V34H35V41H29V34H21V23H14V10H25Z" fill="#fff6da"/><path d="M26 13H38V25H26Z" fill="#ffaa77"/><path d="M28 34H36V47H42V39H50V34H62V45H56V52H47V57H36V63H28V57H17V52H8V45H2V34H14V39H22V47H28Z" fill="currentColor"/>'
    },
    {
      name:'NEXUS', kind:t('Индустриальные моды','Industrial modpack'),
      accent:'#62f5d2', base:'#061f29', bright:'#dcffff',
      title:t('Запусти реактор','Power up the reactor'),
      text:t('Прогресс строится вокруг энергии и автоматизации. Модули эмблемы образуют букву N. В лаунчере и панели управления повторяются линии схем и мятные индикаторы.','Progress revolves around energy and automation. Modular shapes form an N in the emblem. Circuit lines and mint indicators repeat across the launcher and control panel.'),
      event:t('Новый модуль термоядра','New fusion core module'),
      menu:t('Узел управления','Control hub'),
      items:t(['Реактор','Чертежи','Сеть','Ресурсы'],['Reactor','Blueprints','Grid','Resources']),
      symbols:['gem','book','compass','coin'],
      logo:'<path d="m32 1 26 15v20L48 25v-4L32 12 17 21v19l7 8v10L7 48V16Z" fill="currentColor"/><path d="M22 23 30 18 42 31V21L52 33 58 40V48L32 63 26 59V48L32 52 46 44Z" fill="#fff"/><path d="M22 29 39 46 32 49 22 40Z" fill="currentColor"/>'
    }
  ];
  const svg = (body,size=24) => '<svg aria-hidden="true" viewBox="0 0 '+size+' '+size+'" fill="none">'+body+'</svg>';
  const stroke = d => svg('<path d="'+d+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>');
  const arrow = stroke('M5 12h14M13 6l6 6-6 6');
  const logo = p => svg(p.logo,64);
  const mark = p => '<span class="pf-mark">'+logo(p)+'<span>'+p.name+'</span></span>';
  const slug = p => p.name.toLowerCase();
  const skin = p => 'class="pf-'+slug(p)+'" style="--pf-tone:'+p.accent+';--pf-base:'+p.base+';--pf-hi:'+p.bright+';--pf-image:url(assets/'+slug(p)+'.webp)"';
  const pixel = key => svg({
    gem:'<path fill="currentColor" d="M8 1H16V4H19V7H22V17H19V20H16V23H8V20H5V17H2V7H5V4H8Z"/><path d="M8 4H14V7H8V10H5V7H8Z" fill="#fff"/><path d="M16 10H22V17H19V20H16V23H8V20H13V17H16Z" fill="#10263e" opacity=".4"/>',
    sword:'<path d="M2 19H5V16H8V13H11V16H8V19H5V22H2Z" fill="#df9e6d"/><path d="M4 10H9V13H12V16H15V20H11V17H8V14H4Z" fill="currentColor"/><path d="M8 11 17 2H22V7L13 16Z" fill="#fff"/><path d="M11 14 22 3V7L13 16Z" fill="currentColor"/>',
    leaf:'<path d="M2 16V9H4V6H8V4H15V2H22V11H20V16H17V19H9V17H6V20H3V22H1V19H4V16Z" fill="currentColor"/><path d="M4 16 18 5 8 17Z" fill="#24534b"/><path d="M5 9H8V7H14V9H9V11H5Z" fill="white"/>',
    compass:'<path d="M6 2H18V5H21V8H23V16H21V19H18V22H6V19H3V16H1V8H3V5H6Z" fill="currentColor"/><path d="M7 6H17V8H19V16H17V18H7V16H5V8H7Z" fill="#27304c"/><path d="M6 18 10 10 18 6 14 14Z" fill="#fff"/><path d="M10 10 18 6 14 14Z" fill="#fe6e53"/>',
    book:'<path d="M3 3H20V21H3Z" fill="currentColor"/><path d="M6 3H8V17H6ZM9 6H18V12H9Z" fill="#243255" opacity=".6"/><path d="M5 17H20V20H5ZM11 8H16V10H11Z" fill="white"/>',
    coin:'<path d="M6 2H18V5H21V8H23V16H21V19H18V22H6V19H3V16H1V8H3V5H6Z" fill="#f3a448"/><path d="M6 3H18V5H20V8H22V14H19V17H16V19H6V16H3V13H2V7H6Z" fill="#ffd778"/><path d="M10 6H14V8H16V13H14V15H10V13H8V8H10Z" fill="#f3a448"/><path d="M6 5H8V9H5V12H3V7H6Z" fill="#fff"/>'
  }[key]);

  const labels=[t('Сайт','Website'),t('Лаунчер','Launcher'),t('Меню','Game UI'),t('Постер','Poster')];
  const previews=[
    p=>'<div class="pf-sitebar">'+mark(p)+'<div>'+t('О мире　 Новости　 Помощь','World　 News　 Support')+'</div><b>'+t('Кабинет','Account')+'</b></div><div class="pf-lead"><small>'+p.kind+'</small><strong>'+p.title+'</strong><b>'+t('Начать играть','Start playing')+' '+arrow+'</b></div>',
    p=>'<div class="pf-rail">'+logo(p)+stroke('M3 10 12 3 21 10V21H3ZM9 21V14H15V21')+stroke('M3 5H21V19H3ZM8 10H16M8 14H12')+stroke('M3 7H21M3 17H21M8 4V10M15 14V20')+'</div><div class="pf-launch-body"><div class="pf-window">'+p.name+' Launcher <span>−　×</span></div><div class="pf-news"><small>'+t('Новости проекта','Project news')+'</small><strong>'+p.event+'</strong></div><div class="pf-run">'+pixel(p.symbols[0])+'<div>'+p.name+'<small>'+p.kind+'</small></div><b>'+t('Играть','Play')+' '+arrow+'</b></div></div>',
    p=>'<div class="pf-inventory">'+mark(p)+'<strong>'+p.menu+'</strong><div>'+p.items.map((item,i)=>'<div>'+pixel(p.symbols[i])+'<span>'+item+'</span></div>').join('')+'</div></div>',
    p=>'<div class="pf-poster"><small>'+p.kind+'</small>'+mark(p)+'<strong>'+p.title+'</strong></div>'
  ];

  root.innerHTML = '<div class="pf-grid">'+projects.map((p,i)=>
    '<a '+skin(p)+' href="#'+slug(p)+'" aria-haspopup="dialog" aria-label="'+concept+' '+p.name+' · '+p.kind+'"><img src="assets/'+slug(p)+'.webp" width="1600" height="900" alt="" '+(i>1?'loading="lazy"':'')+'><span class="pf-label">'+concept+'</span><span class="pf-arrow">'+stroke('M6 18 18 6M6 6H18V18')+'</span><span class="pf-lockup">'+mark(p)+'<span>'+p.kind+'</span></span></a>'
  ).join('')+'</div><dialog class="pf-modal" aria-labelledby="pf-name"><div class="pf-head"><span>'+concept+'</span><h2 id="pf-name"></h2><button class="pf-x" aria-label="'+t('Закрыть','Close')+'">'+stroke('M6 6 18 18M6 18 18 6')+'</button></div><div class="pf-scroll"><div class="pf-tools" role="group" aria-label="'+t('Выберите макет','Choose a mockup')+'">'+labels.map((label,i)=>'<button data-pf="'+i+'" aria-pressed="false">'+label+'</button>').join('')+'</div><div class="pf-frame"></div><p class="pf-desc"></p></div><div class="pf-controls"><button class="pf-next"><span></span>'+arrow+'</button><a class="btn">'+t('Собрать проект','Build a project')+'</a></div></dialog>';

  const select = selector => root.querySelector(selector);
  const modal = select('.pf-modal');
  const tabs = [...root.querySelectorAll('.pf-tools button')];
  const close = select('.pf-x');
  const languageLink = document.querySelector('.switch');
  let active, tab=0;
  let previousHash='', source;
  const next = () => projects[(projects.indexOf(active)+1)%projects.length];

  function showPreview(index) {
    tab=index;
    tabs.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    select('.pf-frame').innerHTML = '<div '+skin(active)+'><div class="pf-view pf-view-'+index+'" role="img" aria-label="'+t('Макет','Mockup')+' · '+labels[index]+' · '+active.name+'">'+previews[index](active)+'</div></div>';
    select('.pf-scroll').scrollTop=0;
  }
  const full = document.createElement('a');
  full.className = 'inline';
  full.style.cssText = 'display:inline-flex;margin-left:10px;font-size:inherit';
  const demos = {frostveil:'frostveil-site',bloomcraft:'bloomcraft-site',blackstone:'blackstone-forum',nexus:'nexus-launcher',aetheria:'aetheria-design'};
  function showProject(project) {
    active=project;
    select('#pf-name').textContent=active.name;
    select('.pf-desc').textContent=active.text;
    full.href=demos[slug(project)]+(ru?'.html':'-en.html');
    full.textContent=t('Смотреть в Labs ↗','Explore in Labs ↗');
    select('.pf-desc').append(full);
    select('.pf-next span').textContent=next().name;
    select('.pf-next').setAttribute('aria-label',t('Следующий концепт','Next concept')+' — '+next().name);
    select('.pf-controls a').href=(ru?'builder.html':'builder-en.html')+'?concept='+encodeURIComponent(active.name);
    showPreview(tab);
    if(!modal.open) modal.showModal();
    if(languageLink) languageLink.hash=slug(active);
  }
  function navigate(project) {
    history.replaceState(null,'',location.pathname+location.search+'#'+slug(project));
    showProject(project);
  }
  function dismiss() {
    if(!modal.open) return;
    if(active && location.hash==='#'+slug(active)) history.replaceState(null,'',location.pathname+location.search+previousHash);
    modal.close();
    if(languageLink) languageLink.hash=previousHash;
    if(source) source.focus({preventScroll:true});
    source=null;
  }
  function fromHash() {
    const project=projects.find(p=>'#'+slug(p)===location.hash);
    if(!project) return dismiss();
    previousHash='';
    tab=0;
    showProject(project);
  }
  root.querySelectorAll('.pf-grid a').forEach((link,i)=>{
    link.onclick=e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey) return;
      e.preventDefault();
      source=link;
      previousHash=location.hash;
      tab=0;
      navigate(projects[i]);
    };
  });
  tabs.forEach((button,i)=>{
    button.onclick=()=>showPreview(i);
    button.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const position=(i+tabs.length+(e.key==='ArrowRight'?1:-1))%tabs.length;
      tabs[position].focus();
      showPreview(position);
    };
  });
  close.onclick=dismiss;
  select('.pf-next').onclick=()=>navigate(next());
  modal.oncancel=e=>{e.preventDefault();dismiss()};
  modal.onclick=e=>{
    if(e.target!==modal) return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
  };
  window.addEventListener('hashchange',fromHash);
  fromHash();
})();
