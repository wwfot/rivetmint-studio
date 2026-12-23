(() => {
 const en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
 const root=document.getElementById('demo');
 const stages=[
  [t('Открыть разлом','Open a rift'),'key',t('Ключ мшистых руин','Moss Ruins key'),t('Лидер выбирает сложность и приглашает до трёх союзников. Вход стоит один ключ на всю группу. Ключ спишется, когда последний участник подтвердит готовность и сервер подготовит арену.','The leader chooses a difficulty and invites up to three allies. One key covers the party. It is consumed once every player is ready and the arena is available.'),t('Подтвердить готовность','Ready up')],
  [t('Снять печати','Break the seals'),'gem',t('Три древних алтаря','Three ancient altars'),t('У группы восемь минут. Разделитесь, чтобы найти алтари в боковых залах. На каждом нужно удерживать точку 10 секунд. Уход с точки прерывает захват только этого алтаря.','You have eight minutes. Split up to locate the side chambers. Hold each altar for 10 seconds. Leaving a circle interrupts that altar only.'),t('Активировать алтари','Activate altars')],
  [t('Победить стража','Defeat the guardian'),'sword',t('Страж корней','Root warden'),t('Когда здоровье босса падает до половины, он уходит под щит. Перенесите светящийся осколок в центр арены, пока остальные игроки отвлекают стражей. Это откроет окно для финального удара.','At half health the boss shields itself. Carry the glowing shard into the arena center while your team holds off the sentinels. This opens a window for the final strike.'),t('Разрушить щит','Break the shield')],
  [t('Забрать добычу','Claim loot'),'chest',t('Личный тайник','Personal cache'),t('Каждый участник получает собственный набор наград. Выберите один из трёх предметов. Если инвентарь заполнен, награда ждёт в хранилище. Повторный вход в меню сохраняет тот же выбор.','Each participant gets an individual roll. Choose one of three items. If your inventory is full, the reward stays in the vault. Reopening the menu preserves the same roll.'),t('Забрать предмет','Claim item')]
 ];
 const loot=[['staff',t('Посох лозы','Vine staff'),t('Лечение','Healing')],['sword',t('Шип стража','Warden’s thorn'),t('Урон','Damage')],['gem',t('Сердце руин','Ruin heart'),t('Ремесло','Crafting')]];
 const faq=[
  [t('Что настраивает владелец сервера?','What can the server owner tune?'),t('Для каждой карты задаются границы арены, точки входа и выхода, координаты алтарей и босса. Отдельно для каждой сложности — длительность, стоимость входа, здоровье противников и веса предметов в таблице наград.','Each map defines arena bounds, entry and exit points, altars and a boss spawn. Each difficulty has its own timer, entry cost, enemy health and weighted loot table.')],
  [t('Что происходит при выходе игрока?','What if a player disconnects?'),t('Слот остаётся за игроком на 90 секунд. Команда /rift return возвращает его на последнюю контрольную точку. Общий таймер продолжает идти.','The player’s slot stays reserved for 90 seconds. /rift return brings them back to their last checkpoint. The party timer continues.')],
  [t('Как работает выдача наград?','How are rewards delivered?'),t('В проекте за каждым выбором закреплена пара из ID похода и UUID игрока. Повторное нажатие показывает состояние той же выдачи. При неопределённом результате после перезапуска запись попадает на сверку администратору.','The concept pairs each run ID with the player UUID. A second click displays the same claim status. If the result is uncertain after a restart, the record is flagged for admin review.')],
  [t('Какие команды доступны?','What commands are planned?'),t('/rift — меню походов. /rift invite <ник> — приглашение в группу. /rift rewards — невостребованная добыча. Для редактора карт предусмотрено отдельное право riftbound.admin.','/rift opens the run menu. /rift invite <name> invites a player. /rift rewards opens unclaimed loot. The map editor requires riftbound.admin.')]
 ];
 root.innerHTML=`
 <section class="r-hero"><div class="r-wrap">
 <div class="r-top"><a href="#run">${relic('gem',1)} RIVETMINT <b>/ PLUGINS</b></a><a href="#spec">${t('Для администратора','Admin notes')} ↓</a></div>
 <div class="r-copy"><div class="r-kicker">${t('Концепт плагина','Plugin concept')}　/　Paper 1.21.x</div>
 <h1>Riftbound</h1>
 <p>${t('Один ключ на отряд. Восемь минут на штурм руин. У каждого игрока — собственный выбор добычи.','One key for the party. Eight minutes to raid the ruins. Every player chooses their own loot.')}</p>
 <a class="r-cta" href="#run">${t('Посмотреть поход','Preview a run')} <span>↓</span></a>
 <small>${t('Проект Rivetmint. Это макет, сборки для скачивания пока нет.','A Rivetmint concept. No build is available for download.')}</small></div></div></section>
 <div class="r-wrap">
 <section id="run"><div class="r-kicker">01　/　${t('Игровой сценарий','Player experience')}</div><h2>${t('Мшистые руины','Moss Ruins')}</h2>
 <div class="r-steps">${stages.map(([title,k],i)=>`<button data-step="${i}">${relic(k,1)}<span>0${i+1}</span> ${title}</button>`).join('')}</div>
 <div class="r-run"><div class="r-explain" aria-live="polite"></div><div class="r-view"><div class="r-hud"></div></div></div>
 </section><section id="spec"><div class="r-kicker">02　/　${t('Проект механики','Design notes')}</div>
 <h2>${t('На стороне сервера','Server side')}</h2>
 ${faq.map(([q,a],i)=>`<details ${i?'':'open'}><summary>${q}</summary><p>${a.replaceAll('<','&lt;')}</p></details>`).join('')}
 </section></div>`;
 let index=0,choice=0,claimed=false,hard=false;
 const sel=q=>root.querySelector(q);
 function render(){
  const [,k,title,desc,action]=stages[index];
  root.querySelectorAll('[data-step]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
  sel('.r-explain').innerHTML=`<small>${t('Этап','Stage')} 0${index+1} / 04</small><h3>${title}</h3><p>${desc}</p>
  <button class="r-cta" id="r-next">${claimed&&index===3?t('Начать заново','Start over'):action} →</button>`;
  const mode=hard?t('Эксперт','Expert'):t('Обычный','Normal');
  const hud=[
   `<div class="r-pills"><button data-mode="0" aria-pressed="${!hard}">${t('Обычный','Normal')}</button><button data-mode="1" aria-pressed="${hard}">${t('Эксперт','Expert')}</button></div><p>${hard?t('Сила босса ×1.5 · Добыча II','Boss power ×1.5 · Loot II'):t('Сила босса ×1 · Добыча I','Boss power ×1 · Loot I')}</p><div class="r-party">Mira ✓　　Fox ✓　　${t('Вы','You')} …</div>`,
   `<div class="r-loot">${[1,1,0].map((n,i)=>'<div class="altar" style="opacity:'+(n?1:.4)+'">'+relic('gem',1)+'<br>0'+(i+1)+'</div>').join('')}</div><p>${t('Активировано 2 из 3','2 of 3 active')}　·　06:14</p>`,
   `<div class="r-boss"><b>50%</b></div><p>${t('Щит активен. Доставьте осколок.','Shield active. Deliver the shard.')}</p><small>${mode} · 02:45</small>`,
   claimed?`<p>${t('Награда получена','Reward claimed')} ✓</p>${relic(loot[choice][0],1)}<strong>${loot[choice][1]} ${hard?'II':'I'}</strong>`:`<div class="r-loot">${loot.map(([icon,name],i)=>`<button data-loot="${i}" aria-label="${name}" aria-pressed="${choice===i}">${relic(icon,1)}</button>`).join('')}</div><p>${loot[choice][1]} ${hard?'II':'I'}　·　${loot[choice][2]}</p>`
  ];
  sel('.r-hud').innerHTML='<small>/rift　·　'+t('МАКЕТ','PREVIEW')+'</small><h3>'+title+'</h3>'+hud[index];
 }
 root.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  const {step,loot:pick,mode}=btn.dataset;
  if(step!==undefined)index=+step;
  if(mode!==undefined){hard=!!+mode;claimed=false}
  if(pick!==undefined)choice=+pick;
  if(btn.id==='r-next'){
    if(index<3)index++;
    else if(!claimed)claimed=true;
    else {index=0;choice=0;claimed=false;hard=false}
  }
  render();
  if(btn.id==='r-next')sel('#r-next').focus({preventScroll:true});
  if(pick!==undefined||mode!==undefined)sel('[data-'+(pick!==undefined?'loot':'mode')+'="'+(pick??mode)+'"]').focus({preventScroll:true});
 });
 render();
})();
