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
