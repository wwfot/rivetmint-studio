(() => {
 const en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
 const root=document.getElementById('demo');
 const crest=`<svg class="crest" viewBox="0 0 180 130" aria-hidden="true">
 <g fill="#f3b348" stroke="#57321a" stroke-width="2">${['','translate(180 0) scale(-1 1)'].map(transform=>`<g transform="${transform}"><path d="M66 54Q31 54 3 23Q6 61 47 67L14 56Q24 78 54 80L32 75Q42 95 69 91Z"/><path d="M60 63L20 39Q32 61 60 63" fill="#ffefbe" stroke="none"/></g>`).join('')}
 <path fill="#174cb4" stroke="#ffca59" stroke-width="6" d="M90 13L137 53L121 98L90 122L59 98L43 53Z"/>
 <path fill="#fff4d7" d="M90 23L131 94H108L101 80H79L72 94H49ZM90 53L84 68H96Z" fill-rule="evenodd"/>
 <path d="M90 1L94 13L105 16L94 20L90 32L86 20L75 16L86 13Z" stroke="#fff1bc" stroke-width="2"/>
 <path fill="#82e6ff" stroke="#ffca59" stroke-width="3" d="M90 83L102 98L90 114L78 98Z"/></g></svg>`;
 const colors=[['#10265B',t('Глубина','Midnight')],['#235ED1',t('Сапфир','Sapphire')],['#86D8FF',t('Небо','Sky')],['#FFCA59',t('Золото','Gold')],['#FFF4D7',t('Облако','Cloud')]];
 const designs=[
  [t('Аватар','Avatar'),'1:1',`<div class="ad-avatar">${crest}</div>`,t('Сократили логотип до одной буквы. Золотой контур отделяет знак от тёмной и светлой темы Discord.','Reduced the logo to one initial. A gold keyline separates the emblem from both Discord themes.')],
  [t('Баннер','Banner'),'3:1',`<div class="ad-banner">${crest}<strong>Aetheria<small>${t('Сезон II　✦　Острова ветра','Season II　✦　Isles of Wind')}</small></strong></div>`,t('В широкой обложке оставили название и номер сезона в центральной зоне, чтобы они пережили обрезку на телефоне.','The title and season stay within the central safe area so they survive mobile cropping.')],
  [t('Анонс','Announcement'),'4:5',`<div class="ad-poster">${crest}<div><small>AETHERIA　/　SKYBLOCK</small><strong>${t('Острова<br>ветра','Isles of<br>Wind')}</strong><b>18.07　 ✦　 16:00 UTC</b></div></div>`,t('Вертикальный пост для ленты. Дату старта можно прочитать даже на уменьшенной карточке.','A vertical social post with a start time that remains readable at thumbnail size.')]
 ];
 root.innerHTML=`
 <div class="ad-wrap">
 <div class="ad-top"><b>RIVETMINT　/　DESIGN</b><a href="#art">${t('Носители','Applications')} ↓</a><a href="#items">${t('Ресурспак','Resource pack')} ↓</a></div>
 <div class="ad-title"><div><small>01　 /　SKYBLOCK</small><h1>Aetheria</h1></div><p>${t('Фирменный стиль небесного королевства. Крылья с парусов перешли на герб, а сапфир в его центре стал игровой валютой.','A visual identity for a kingdom in the sky. Wings from the airships’ sails frame the crest. Its central sapphire doubles as in-game currency.')}</p></div>
 <button class="ad-cover" aria-label="${t('Открыть иллюстрацию','View artwork')}"><img src="assets/aetherbrand.webp" alt="Aetheria"><span>↗</span></button>
 <section class="ad-kit"><div class="ad-logo">${crest}<strong>Aetheria</strong></div>
 <div class="ad-palette"><small>02　/　${t('Система цвета','Color system')}</small><h2>${t('Небо и золото','Sky and gold')}</h2><p>${t('Синий объединяет игровые панели и обложки. Золотом отмечены награды и активные элементы. Нажмите на цвет, чтобы скопировать код.','Blue connects interface panels and covers. Gold marks rewards and selected states. Click a swatch to copy its code.')}</p>
 <div class="ad-colors">${colors.map(([hex,title])=>`<button data-hex="${hex}" title="${title}" aria-label="${title} ${hex}"><i style="background:${hex}"></i>${hex}</button>`).join('')}</div><output></output></div></section>
 <section id="art"><small>03　/　${t('Оформление сообщества','Community graphics')}</small><h2>${t('Один мир в трёх форматах','One world, three formats')}</h2>
 <div class="ad-desk"><div class="ad-stage"></div><div class="ad-side"><div class="ad-modes">${designs.map(([name,ratio],i)=>`<button data-art="${i}">${name}<span>${ratio}</span></button>`).join('')}</div><p aria-live="polite"></p></div></div></section>
 <section id="items"><small>04　/　${t('Ресурспак','Resource pack')}</small><h2>${t('Внутри игры','In the game')}</h2><p>${t('Предметы на сетке 16 × 16. Меняйте редкость, чтобы сравнить палитры игрового набора.','Items drawn on a 16 × 16 grid. Switch rarity to compare the item palettes.')}</p>
 <div class="ad-variants">${t(['Сапфир','Изумруд','Аметист','Рубин'],['Sapphire','Emerald','Amethyst','Ruby']).map((n,i)=>'<button data-variant="'+i+'">'+n+'</button>').join('')}</div>
 <div class="ad-sprites"></div>
 <div class="ad-ranks">${t(['Путник','Пилот','Капитан'],['Traveler','Pilot','Captain']).map((rank,i)=>`<div>${relic(['gem','wing','staff'][i],[0,1,2][i])}<span>${rank}</span><b>${['Jun','Kite','Ari'][i]}</b></div>`).join('')}</div>
 </section></div>
 <dialog><button aria-label="${t('Закрыть','Close')}">×</button><img src="assets/aetherbrand.webp" alt="Aetheria"></dialog>`;
 const $=s=>root.querySelector(s);
 function view(i){
  $('.ad-stage').innerHTML=designs[i][2];
  $('.ad-side p').textContent=designs[i][3];
  root.querySelectorAll('[data-art]').forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
 }
 function sprite(n){
  $('.ad-sprites').innerHTML=['gem','wing','sword','bow','staff','chest'].map((k,i)=>'<div>'+relic(k,n)+'<span>'+t(['Валюта','Крылья','Клинок','Лук','Посох','Сундук'],['Currency','Wings','Blade','Bow','Staff','Chest'])[i]+'</span></div>').join('');
  root.querySelectorAll('[data-variant]').forEach((el,k)=>el.setAttribute('aria-pressed',String(n===k)));
 }
 view(1);sprite(0);
 root.onclick=async e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  const {art,variant,hex}=btn.dataset;
  if(btn.classList.contains('ad-cover'))$('dialog').showModal();
  if(btn.closest('dialog'))$('dialog').close();
  if(art!==undefined)view(+art);
  if(variant!==undefined)sprite(+variant);
  if(hex){
   try{await navigator.clipboard.writeText(hex);$('output').textContent=t('Скопировано ','Copied ')+hex}
   catch{$('output').textContent=hex}
  }
 };
})();
