const $ = selector => document.querySelector(selector);
const ru = document.documentElement.lang === 'ru';
const themeButton = $('#theme');
const worlds = ['Aetheria','Frostveil','Bloomcraft','Blackstone','NEXUS'];
let currentWorld = 0;
const hero = $('.hero');
function setWorld(index) {
  currentWorld = (index + worlds.length) % worlds.length;
  const name = worlds[currentWorld];
  const id = name.toLowerCase();
  const link = $('.showreel a');
  link.href = (ru ? 'portfolio.html#' : 'portfolio-en.html#') + id;
  link.querySelector('b').firstChild.textContent = name + ' ';
  link.querySelector('small').textContent = '0'+(currentWorld+1)+' / 05';
  if (hero.dataset.world === id) return;
  hero.dataset.world = id;
  const img = $('.landscape img');
  img.src = 'assets/'+id+'.webp';
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    img.animate([{opacity:.55},{opacity:1}], {duration:420});
}
function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('meta[name="theme-color"]').content = dark ? '#081529' : '#ffffff';
  themeButton.setAttribute('aria-pressed',String(dark));
  if(hero && currentWorld < 2) setWorld(dark ? 1 : 0);
}
themeButton.onclick = () => {
  applyTheme(document.documentElement.dataset.theme !== 'dark');
  try { localStorage.setItem('rivetmint.theme',document.documentElement.dataset.theme); } catch {}
};
applyTheme(document.documentElement.dataset.theme === 'dark');
if(hero) {
  $('.showreel button:first-child').onclick = () => setWorld(currentWorld-1);
  $('.showreel button:last-child').onclick = () => setWorld(currentWorld+1);
}
const menu = $('#menu');
function toggleMenu(open) {
  $('#nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if(!menu.contains(e.target)) toggleMenu(false); });
document.addEventListener('keydown', e => {
  if(e.key==='Escape' && $('#nav').classList.contains('open')) { toggleMenu(false); menu.focus(); }
});
function preserveSection() {
  const alt = $('.switch');
  if ($('#builder')) {
    const params = new URLSearchParams(location.search);
    const allowed = new URLSearchParams();
    for(const [key,value] of params) {
      if(['concept','service'].includes(key) && /^[a-zA-Z,-]{1,150}$/.test(value)) allowed.append(key,value);
    }
    alt.search = allowed;
  }
  if (location.hash && document.getElementById(location.hash.slice(1))) alt.hash = location.hash;
  else alt.hash = '';
}
window.addEventListener('hashchange',preserveSection);
preserveSection();
const walk = $('#walk');
if(walk){
  const stages = ru ? [
    ['С возвращением!', 'Вас не было 10 дней. За это время на сервере открыли порт. Посмотрите, как туда добраться.', '/catchup'],
    ['Дорога к порту','Идите от спавна на восток. Координаты причала в мире world — X 320, Y 64, Z −140. Подойдите к нему на восемь блоков.', 'Подойти к причалу'],
    ['Вы открыли порт!', 'Маршрут завершён. Владелец сервера увидит в отчёте ещё одно посещение новой локации. Это демо, игровые данные не записаны.', 'Пройти ещё раз']
  ] : [
    ['Welcome back!', 'You were away for 10 days. A new harbor opened while you were gone. Find out how to get there.', '/catchup'],
    ['To the harbor','Take the east road from spawn. The dock is at X 320, Y 64, Z −140 in world. Get within eight blocks of it.', 'Approach the dock'],
    ['Harbor discovered!', 'Route complete. The server owner would see one more visit in the report. This demo saves no game data.', 'Try again']
  ];
  let step=0;
  function show(n){
    step=n;
    $('#steps').textContent=(n+1)+' / 3';
    [$('#stage').textContent,$('#story').textContent,$('.next').textContent]=stages[n];
    $('.walk-art').style.backgroundPosition=['50% 46%','20% 85%','85% 22%'][n];
  }
  $('#demo').onclick=()=>{show(0);walk.showModal();$('.next').focus()};
  $('.next').onclick=()=>show((step+1)%3);
  $('.close').onclick=()=>walk.close();
  walk.onclick=e=>{if(e.target===walk)walk.close()};
}
if($('#copy')){
  const label=$('#copy span'), initial=label.textContent;
  let reset;
  $('#copy').onclick=async()=>{
    const code=$('pre code');
    try{
      await navigator.clipboard.writeText(code.textContent);
      label.textContent=ru?'Скопировано':'Copied';
    }catch{
      const range=document.createRange();range.selectNodeContents(code);
      const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
      label.textContent=ru?'Выделено':'Selected';
    }
    clearTimeout(reset);reset=setTimeout(()=>label.textContent=initial,2400);
  };
}

if ($('#services')) {
  const all = selector => [...document.querySelectorAll(selector)];
  const cards = all('.card');
  const filters = all('.filters button');
  const detail = $('#detail');
  const brief = $('#brief');
  const choices = all('.choices input');
  const feedback = new WeakMap();
  let active;
  let previousHash = '#services';
  let filter = 'all';

  const standalone = $('#services').dataset.service;
  if (standalone) active = {id:standalone};
  const requests = new Map();
  // Only service selections persist within this tab. Free text stays in the form.
  const keyName = 'rivetmint.items.' + document.documentElement.lang;
  try {
    for(const [key,item] of JSON.parse(sessionStorage.getItem(keyName) || '[]')) {
      const field = choices.find(box => box.value === key.split('/')[0]);
      if (field && typeof item === 'string') {
        field.checked = true;
        requests.set(key,item);
      }
    }
  } catch {}
  const search = $('#find-service');
  const normal = text => text.toLowerCase().replaceAll('ё', 'е').replace(/[^а-яa-z0-9]/g, '');
  const stem = word => word
    .replace(/^(обложк|анимаци|текстур|сборк|проверки|иконк|картинк|настройк|разработк|заставк|систем|механик|превью|видеосъемк)(а|и|у|е|ой|ов|ок|ю|я|ы|ий|ями|ах)$/, '$1')
    .replace(/^(сайт|сервер|лаунчер|логотип|плагин|текстурпак|ресурспак|форум|бот|мод|интерфейс|баннер|трейлер|предмет|ранг|квест|эффект)(а|ы|у|ов|е|ам|ом|ами|ах)$/, '$1');
  const index = new Map(cards.map(card => {
    const title = card.querySelector('h3').textContent;
    const subjects = [...card.querySelector('template').content.querySelectorAll('.offer')];
    return [card, {
      title: normal(title),
      description: normal(card.querySelector('.summary').textContent),
      subjects: subjects.map(row => {
        const name = row.querySelector('summary span').textContent;
        return {name, keywords:normal(name + ' ' + row.dataset.other), description:normal(row.querySelector('p').textContent)};
      })
    }];
  }));
  function matchOptions(card) {
    const query = search.value.toLowerCase().trim().split(/\s+/).map(normal).map(stem).filter(term => term && !['для','с','и','на','of','a','and','for'].includes(term));
    const group = index.get(card);
    const joined = query.join('');
    if (joined.length > 3 && !query.includes(joined)) {
      const exact = group.subjects.filter(s => s.keywords.includes(joined));
      if (exact.length) return exact;
    }
    if (!query.length || query.every(term => group.title.includes(term))) return null;
    const hits = group.subjects.filter(s => query.every(term => group.title.includes(term) || s.keywords.includes(term)));
    if (hits.length) return hits;
    if (query.every(term => group.description.includes(term))) return null;
    return group.subjects.filter(s => query.every(term => group.title.includes(term) || s.description.includes(term)));
  }
  function selectGroup(group) {
    filter = group;
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.group === group)));
    cards.forEach(card => {
      const hits = matchOptions(card);
      card.hidden = (group !== 'all' && card.dataset.category !== group) || hits?.length === 0;
      const match = card.querySelector('.match');
      match.hidden = !hits?.length;
      match.textContent = hits?.slice(0,2).map(s => s.name).join(' · ') || '';
      card.querySelector('.summary').hidden = !match.hidden;
    });
    const count = cards.filter(card => !card.hidden).length;
    $('.empty').hidden = !!count;
    $('#count').textContent = ru ? 'Показано направлений — ' + count : 'Categories shown — ' + count;
  }
  filters.forEach(button => button.onclick = () => {
    search.value = '';
    selectGroup(button.dataset.group);
  });
  if(search) {
    search.oninput = () => selectGroup('all');
    $('.reset').onclick = () => {search.value = ''; selectGroup('all'); search.focus();};
    search.onkeydown = event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        $('.card:not([hidden]) a')?.click();
      }
    };
  }

  function updateSelections() {
    const count = requests.size;
    const button = $('.shortlist');
    if(button) button.hidden = count === 0;
    if(button) button.querySelector('span').textContent = (ru ? 'Мой бриф' : 'My brief') + ' · ' + count;
    $('#make-brief span').textContent = count
      ? (ru ? 'К брифу' : 'View brief') + ' · ' + count
      : (ru ? 'Составить бриф' : 'Create brief');
    for (const row of all('#scope .offer')) {
      const name = row.querySelector('summary span').textContent;
      const picked = requests.has(active.id + '/' + name);
      row.classList.toggle('picked', picked);
      const toggle = row.querySelector('.pick');
      toggle.setAttribute('aria-pressed', String(picked));
      toggle.title = picked ? (ru ? 'Убрать из брифа' : 'Remove from brief') : (ru ? 'Добавить в бриф' : 'Add to brief');
      toggle.setAttribute('aria-label', toggle.title + ' — ' + name);
    }
  }

  function setHash(hash) {
    history.replaceState(null, '', location.pathname + location.search + hash);
    preserveSection();
  }
  function showCard(card) {
    active = card;
    $('#full-service').href = card.querySelector('a').href;
    if (card.hidden) {search.value = ''; selectGroup('all');}
    $('.detail-cover').className = 'detail-cover ' + card.classList[1];
    $('.eyebrow').textContent = filters.find(f => f.dataset.group === card.dataset.category).textContent;
    $('#selected-title').textContent = card.querySelector('h3').textContent;
    $('#scope').replaceChildren(card.querySelector('template').content.cloneNode(true));
    const hits = matchOptions(card);
    if (hits?.length) {
      const rows = all('#scope .offer');
      const match = row => hits.some(hit => hit.name === row.querySelector('summary span').textContent);
      const matches = rows.filter(match);
      const ordered = [...matches, ...rows.filter(row => !match(row))];
      const groups = all('#scope .offer-grid > div');
      ordered.forEach((row,i) => {
        row.classList.toggle('hit', i < matches.length);
        groups[Number(i >= Math.ceil(rows.length/2))].append(row);
      });
      if (matches.length === 1) matches[0].querySelector('details').open = true;
    }
    updateSelections();
    if (!detail.open) detail.showModal();
    $('#scope').scrollTop = 0;
    detail.scrollTop = 0;
  }
  function openFromHash() {
    const target = cards.find(card => '#' + card.id === location.hash);
    if (target) {
      if (brief.open) brief.close();
      previousHash = '#services';
      showCard(target);
    } else {
      if (detail.open) detail.close();
      if (location.hash === '#services' && filter !== 'all') selectGroup('all');
    }
  }
  cards.forEach(card => {
    card.querySelector('a').onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      previousHash = location.hash || '#services';
      setHash('#' + card.id);
      showCard(card);
    };
  });
  function dismissDetail() {
    if(standalone) return;
    if (active && location.hash === '#' + active.id) setHash(previousHash);
    detail.close();
  }
  detail.oncancel = event => {event.preventDefault(); dismissDetail();};
  if(!standalone) detail.querySelector('.close').onclick = dismissDetail;
  brief.querySelector('.close').onclick = () => brief.close();
  [detail, brief].forEach(box => box.onclick = event => {
    if (event.target !== box) return;
    const rect = box.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) {
      if (box === detail) dismissDetail();
      else brief.close();
    }
  });
  if(!standalone) {
    window.addEventListener('hashchange', openFromHash);
    openFromHash();
  }

  async function copyText(button, value, fallback) {
    const span = button.querySelector('span');
    if (!span.dataset.initial) span.dataset.initial = span.textContent;
    clearTimeout(feedback.get(span));
    try {
      await navigator.clipboard.writeText(value);
      span.textContent = ru ? 'Скопировано' : 'Copied';
    } catch {
      fallback();
      span.textContent = ru ? 'Скопируйте вручную' : 'Copy manually';
    }
    span.classList.add('feedback');
    feedback.set(span, setTimeout(() => {span.textContent = span.dataset.initial; span.classList.remove('feedback');}, 2300));
  }
  $('#share').onclick = () => {
    const link = location.href;
    copyText($('#share'), link, () => window.prompt(ru ? 'Скопируйте ссылку' : 'Copy link',link));
  };

  const defaultHint = $('#goal').placeholder;
  function updateBriefHint() {
    const picked = choices.filter(box => box.checked);
    const card = picked.length === 1 && document.getElementById(picked[0].value);
    $('#goal').placeholder = card
      ? card.querySelector('template').content.querySelector('.prompt span').textContent
      : (picked.length === 1 && picked[0].value === standalone ? $('#scope .prompt span').textContent : defaultHint);
  }
  function showPreview(on) {
    if (!on) updateBriefHint();
    $('#edit').hidden = on;
    $('#preview').hidden = !on;
    if (!brief.open) brief.showModal();
    brief.scrollTop = 0;
    (on ? $('#message') : brief.querySelector('.close')).focus({preventScroll:true});
  }
  function showRequests() {
    try {sessionStorage.setItem(keyName,JSON.stringify([...requests]));} catch {}
    updateSelections();
    const list = $('#requests');
    list.replaceChildren();
    for (const [key,title] of requests) {
      const row = document.createElement('button');
      row.type = 'button';
      row.textContent = title + ' ×';
      row.setAttribute('aria-label',(ru ? 'Убрать из брифа ' : 'Remove from brief ') + title);
      row.onclick = () => {
        requests.delete(key);
        const id = key.split('/')[0];
        if (![...requests.keys()].some(k=>k.startsWith(id+'/'))) choices.find(box=>box.value===id).checked = false;
        showRequests();
        updateBriefHint();
      };
      list.append(row);
    }
    list.hidden = !requests.size;
  }
  showRequests();
  function startBrief(example) {
    choices.find(box => box.value === active.id).checked = true;
    if (example) requests.set(active.id + '/' + example, example);
    showRequests();
    dismissDetail();
    showPreview(false);
  }
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    try {
      const items = JSON.parse(sessionStorage.getItem(keyName) || '[]');
      requests.clear();
      for (const [k,v] of items) requests.set(k,v);
      choices.forEach(box=>box.checked=[...requests.keys()].some(k=>k.startsWith(box.value+'/')));
      showRequests();
    } catch {}
  });
  $('#make-brief').onclick = () => {
    if (!requests.size || [...requests.keys()].some(key => key.startsWith(active.id + '/'))) startBrief();
    else {dismissDetail(); showPreview(false);}
  };
  $('#scope').onclick = event => {
    if (event.target.closest('.jump-rate')) {
      const delivery = $('#scope .delivery');
      delivery.open = true;
      delivery.querySelector('summary').focus({preventScroll:true});
      delivery.scrollIntoView({block:'start'});
      return;
    }
    const pick = event.target.closest('.pick');
    if (pick) {
      const name = pick.closest('.offer').querySelector('summary span').textContent;
      const key = active.id + '/' + name;
      if (requests.has(key)) requests.delete(key);
      else requests.set(key, name);
      choices.find(box => box.value === active.id).checked = [...requests.keys()].some(key => key.startsWith(active.id + '/'));
      showRequests();
      return;
    }
    const button = event.target.closest('.choose-case');
    if (button) startBrief(button.closest('details').querySelector('summary').textContent.trim());
  };
  all('.discuss').forEach(button => button.onclick = () => showPreview(false));
  choices.forEach(box => box.onchange = () => {
    if (!box.checked) {
      for (const key of requests.keys()) {
        if (key.startsWith(box.value + '/')) requests.delete(key);
      }
      showRequests();
    }
    updateBriefHint();
  });
  $('#revise').onclick = () => showPreview(false);
  $('#request').onsubmit = event => {
    event.preventDefault();
    const selected = choices.filter(box => box.checked).map(box => box.nextElementSibling.textContent);
    if (!selected.length) {
      choices[0].setCustomValidity(ru ? 'Выберите хотя бы одну услугу' : 'Select at least one service');
      choices[0].reportValidity();
      choices[0].setCustomValidity('');
      return;
    }
    const goal = $('#goal').value.trim();
    const date = $('#deadline').value.trim();
    const message = [
      ru ? 'Привет, Rivetmint! Хочу обсудить проект.' : 'Hi Rivetmint! I’d like to discuss a project.',
      (ru ? 'Услуги — ' : 'Services — ') + selected.join(', '),
      requests.size && (ru ? 'Что нужно — ' : 'Requested work — ') + [...requests.values()].join(', '),
      goal,
      date && (ru ? 'Желаемый срок — ' : 'Target date — ') + date,
      ru ? 'Подскажите, сколько это будет стоить и когда сможете начать?' : 'Could you share an estimate and your availability?'
    ].filter(Boolean).join('\n\n');
    if (message.length > 1900) {
      $('#goal').setCustomValidity(ru ? 'Сократите текст или уберите часть примеров, чтобы бриф поместился в одно сообщение.' : 'Shorten the description or remove a few examples to fit one message.');
      $('#goal').reportValidity();
      $('#goal').setCustomValidity('');
      return;
    }
    $('#message').value = message;
    $('#copy-brief').disabled = false;
    showPreview(true);
  };
  $('#message').oninput = () => $('#copy-brief').disabled = !$('#message').value.trim();
  $('#copy-brief').onclick = () => copyText($('#copy-brief'), $('#message').value, () => {
    $('#message').focus();
    $('#message').select();
  });
}
