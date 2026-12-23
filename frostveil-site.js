(() => {
 const en=document.documentElement.lang==='en', t=(a,b)=>en?b:a;
 const root=document.getElementById('demo');
 const seal='<svg width="40" height="48" viewBox="0 0 40 48" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M20 2v44M10 10l10 10 10-10M3 10l17 18 17-18M4 20l16 16 16-16M3 28l17 18 17-18"/><path fill="currentColor" d="M20 3l3 6-3 5-3-5z"/></svg>';
 const roles=[
  ['bow',t('Следопыт','Ranger'),t('Дальний бой','Ranged'),t('Метка охотника','Hunter’s mark'),t('Отметьте врага выстрелом. В следующие 6 секунд отряд видит его сквозь метель и наносит на 15% больше урона.','Mark a target with an arrow. For 6 seconds your party can see it through the blizzard and deals 15% more damage.'),t('Лук северного ветра','Northwind bow'),[5,2,4]],
  ['sword',t('Страж','Warden'),t('Защита','Defense'),t('Ледяной бастион','Glacial bastion'),t('Поднимите стену льда перед союзниками. Она останавливает стрелы на 5 секунд и рассыпается, замедляя ближайших врагов.','Raise an ice wall in front of your allies. It blocks arrows for 5 seconds and shatters, slowing nearby enemies.'),t('Клинок инея','Frost blade'),[3,5,2]],
  ['staff',t('Чародей','Arcanist'),t('Поддержка','Support'),t('Северное сияние','Aurora'),t('Создайте круг радиусом 4 блока. В течение 8 секунд каждое попадание по врагу внутри круга лечит ближайшего союзника.','Draw a circle with a radius of 4 blocks. For 8 seconds each hit inside the circle heals a nearby ally.'),t('Посох полярной звезды','Pole star staff'),[3,2,5]]
 ];
 const routes=[
  ['home',t('Застава','Outpost'),t('Разожгите три сигнальных костра до наступления ночи. У смотрителя вы получите карту перевала.','Light three signal fires before nightfall. The keeper will give you a map of the pass.'),'01',t('Соло','Solo')],
  ['trail',t('Белый перевал','White Pass'),t('Проведите караван через ущелье. Следите за следами на снегу, чтобы обойти стаю волков.','Escort a caravan through the ravine. Watch the tracks in the snow to avoid the wolf pack.'),'08',t('2–3 игрока','2–3 players')],
  ['frostveil',t('Цитадель','Citadel'),t('Разделите отряд между двумя башнями. Одновременно активируйте печати, чтобы снять щит с ледяного короля.','Split the party between two towers. Trigger the seals in unison to break the Ice King’s shield.'),'15',t('3–5 игроков','3–5 players')]
 ];
 const start=t('Начать путь','Begin journey'),choose=t('Выбрать класс','Choose a class');
 root.innerHTML=`
 <section class="fv-hero" id="north">
 <div class="fv-wrap fv-nav"><a class="fv-brand" href="#north">${seal}Frostveil</a>
 <div><a href="#roles">${t('Классы','Classes')}</a><a href="#lands">${t('Экспедиции','Expeditions')}</a><a href="#guide">${t('Как играть','How to play')}</a></div>
 <button class="fv-enter">${t('Мой герой','My hero')} ↗</button></div>
 <div class="fv-wrap fv-head"><div class="fv-tag">${t('Сезон I　/　Зов севера','Season I　/　Call of the North')}</div>
 <h1>Frostveil</h1>
 <p>${t('За стеной вечной зимы проснулся ледяной король. Соберите отряд и верните свет в долину.','The Ice King stirs beyond the wall of winter. Gather your party and bring light back to the valley.')}</p>
 <div class="fv-links"><a class="fv-btn" href="#roles">${start} <span>→</span></a><a href="#lands">${t('Исследовать мир','Explore the world')} ↓</a></div></div>
 <div class="fv-wrap fv-foot"><span>MINECRAFT JAVA <b>1.21.4</b></span><i></i><span>RPG <b> / </b> PvE</span><i></i><span>${t('Группы до 5 игроков','Parties of up to 5')}</span></div>
 </section>
 <section class="fv-wrap fv-block" id="roles"><div class="fv-tag">01　/　${t('Архетипы','Archetypes')}</div><h2>${t('Выберите героя','Choose your hero')}</h2>
 <div class="fv-roles">${roles.map(([icon,name,info],i)=>`<button data-role="${i}">${relic(icon,[1,0,2][i])}<span>${name}<small>${info}</small></span></button>`).join('')}</div>
 <div class="fv-details" aria-live="polite"></div></section>
 <section class="fv-wrap fv-block" id="lands"><div class="fv-tag">02　/　${t('Экспедиции','Expeditions')}</div><h2>${t('Дорога к цитадели','Road to the citadel')}</h2>
 <div class="fv-lands">${routes.map(([img,title,desc,lvl,group])=>`<article><img loading="lazy" src="assets/${img}.webp" alt=""><div><small>LVL ${lvl}　 /　 ${group}</small><h3>${title}</h3><p>${desc}</p></div></article>`).join('')}</div></section>
 <section id="guide" class="fv-wrap fv-block"><div class="fv-tag">03　/　${t('Первый вход','Getting started')}</div><h2>${t('Как играть','How to play')}</h2>
 <p>${t('В мире Frostveil игрок выбирает класс у костра на заставе. Менять его можно до первого похода через перевал. Посмотрите, с чем ваш герой отправится в путь.','In Frostveil, players choose a class at the outpost campfire. You can switch until your first trek through the pass. See what your hero will bring.')}</p>
 <button class="fv-btn fv-enter">${t('Стартовый набор','Starting gear')} →</button></section>
 <dialog><button class="fv-x" aria-label="${t('Закрыть','Close')}">×</button><div id="fv-kit"></div></dialog>`;
 const $=s=>root.querySelector(s);
 let role=0;
 function select(i){
  role=i;
  const [icon,name,,spell,desc,item,stats]=roles[i];
  root.querySelectorAll('[data-role]').forEach((btn,n)=>btn.setAttribute('aria-pressed',String(i===n)));
  $('.fv-details').innerHTML=`<div><small>${t('Способность','Skill')}</small><h3>${spell}</h3><p>${desc}</p></div><div>${stats.map((v,k)=>'<label>'+t(['Урон','Защита','Контроль'],['Damage','Defense','Control'])[k]+'<meter min="0" max="5" value="'+v+'"></meter></label>').join('')}</div><button class="fv-btn fv-enter">${t('Мой набор','My gear')} ↗</button>`;
  $('#fv-kit').innerHTML=`<div class="fv-tag">${t('Ваш герой','Your hero')}</div><h2>${name}</h2><p>LVL 01　 /　 ${routes[0][1]}</p>${[[icon,item],['gem',t('Камень возврата','Recall stone')],['key',t('Ключ от хижины','Cabin key')]].map(([k,v])=>'<div class="fv-row">'+relic(k,[1,0,2][i])+v+'</div>').join('')}<p>${t('Демонстрация сайта. Игровой сервер не запущен.','Website demo. There is no live server.')}</p><a class="fv-btn" href="#roles">${choose}</a>`;
 }
 root.addEventListener('click',e=>{
  const btn=e.target.closest('[data-role]');
  if(btn)select(+btn.dataset.role);
  if(e.target.closest('.fv-enter'))$('dialog').showModal();
  if(e.target.closest('.fv-x,dialog a'))$('dialog').close();
 });
 select(role);
})();
