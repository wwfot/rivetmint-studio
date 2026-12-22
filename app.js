const $ = selector => document.querySelector(selector);
const ru = document.documentElement.lang === 'ru';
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

  function selectGroup(group) {
    filter = group;
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.group === group)));
    cards.forEach(card => card.hidden = group !== 'all' && card.dataset.category !== group);
    const count = cards.filter(card => !card.hidden).length;
    $('#count').textContent = ru ? 'Показано услуг — ' + count : 'Services shown — ' + count;
  }
  filters.forEach(button => button.onclick = () => selectGroup(button.dataset.group));

  function setHash(hash) {
    history.replaceState(null, '', location.pathname + location.search + hash);
    preserveSection();
  }
  function showCard(card) {
    active = card;
    if (card.hidden) selectGroup('all');
    $('.detail-cover').className = 'detail-cover ' + card.classList[1];
    $('.eyebrow').textContent = filters.find(f => f.dataset.group === card.dataset.category).textContent;
    $('#selected-title').textContent = card.querySelector('h3').textContent;
    $('#scope').replaceChildren(card.querySelector('template').content.cloneNode(true));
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
    if (active && location.hash === '#' + active.id) setHash(previousHash);
    detail.close();
  }
  detail.oncancel = event => {event.preventDefault(); dismissDetail();};
  detail.querySelector('.close').onclick = dismissDetail;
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
  window.addEventListener('hashchange', openFromHash);
  openFromHash();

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
      : defaultHint;
  }
  function showPreview(on) {
    if (!on) updateBriefHint();
    $('#edit').hidden = on;
    $('#preview').hidden = !on;
    if (!brief.open) brief.showModal();
    brief.scrollTop = 0;
    (on ? $('#message') : brief.querySelector('.close')).focus({preventScroll:true});
  }
  const requests = new Map();
  function showRequests() {
    const list = $('#requests');
    list.replaceChildren();
    for (const [key,title] of requests) {
      const row = document.createElement('button');
      row.type = 'button';
      row.textContent = title + ' ×';
      row.setAttribute('aria-label',(ru ? 'Убрать из брифа ' : 'Remove from brief ') + title);
      row.onclick = () => {requests.delete(key); showRequests();};
      list.append(row);
    }
    list.hidden = !requests.size;
  }
  function startBrief(example) {
    choices.find(box => box.value === active.id).checked = true;
    if (example) requests.set(active.id + '/' + example, example);
    showRequests();
    dismissDetail();
    showPreview(false);
  }
  $('#make-brief').onclick = () => startBrief();
  $('#scope').onclick = event => {
    if (event.target.closest('.jump-rate')) {
      const delivery = $('#scope .delivery');
      delivery.focus({preventScroll:true});
      delivery.scrollIntoView({block:'start'});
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
      requests.size && (ru ? 'Интересуют варианты — ' : 'Interested in — ') + [...requests.values()].join(', '),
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
