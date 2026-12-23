(() => {
  const root=document.querySelector('#demo');
  const t=(ru,en)=>document.documentElement.lang==='ru'?ru:en;
  const $=selector=>root.querySelector(selector);
  const icon=d=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
  const pixel=(rows,colors)=>'<svg aria-hidden="true" class="bc-pixel" shape-rendering="crispEdges" viewBox="0 0 '+rows[0].length+' '+rows.length+'">'+rows.map((row,y)=>Array.from(row,(v,x)=>v==='.'?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="#'+colors[v]+'"/>').join('')).join('')+'</svg>';
  const petals=['fff8eb','ffa9ac','ef686f','d84259','ffd761','41834d','72ac47','285b34','fff9b4'];
  const flower=pixel(['....2222....','...211122...','.2221122222.','211224422112','212248442122','222248442223','.3322442223.','..22222222..','..21233213..','...33.733...','66....7..655','566...7.6657','.5565.75657.','..75557577..','....7777....'],petals);
  const heart=pixel(['.333..333.','3222332223','3212222223','3222222223','.32222223.','..322223..','...3223...','....33....'],petals);
  const cherry=pixel(['....5557666.','...65.755666','...6..7..557','..65..7.....','..77..57....','.3333..7....','311223.3333.','312223311223','322223312223','.3333.322223','.......3333.'],petals);
  const house=pixel(['.....88......','....8448.....','...843348.77.','..8432234877.','.84322223487.','843222222348.','7777777777777','.58888588885.','.58448587785.','.58448587785.','.58888587785.','5577777777755'],petals);
  const arrow=icon('M4 12h16m-6-6 6 6-6 6'), mapIcon=icon('M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17');
  const places=[
    [t('Дом пчеловода','Beekeeper’s cottage'),24,41,'-192 / 68 / 96','MiraBee',t('У первого улья висит сундук с ножницами. Заберите соты для свечей и не забудьте подкинуть дров в костёр.','There are shears by the first hive. Gather honeycomb for candles and remember to stoke the campfire.'),'733622/fff2bd',cherry],
    [t('Каменный мост','Stone bridge'),54,59,'0 / 64 / 0','Fenn',t('Здесь появляются новички. Выберите книгу из почтового ящика у моста, чтобы найти свободный участок и познакомиться с соседями.','New arrivals start here. Pick up a guidebook from the mailbox to find an open plot and meet your neighbors.'),'382115/f4b486',heart],
    [t('Мельница','Windmill'),79,27,'160 / 81 / 176','Oakley',t('Каждую субботу здесь работает рынок. Договоритесь о цене в алмазах или обменяйте улов на свежий хлеб.','The market opens every Saturday. Settle on a price in diamonds or trade your catch for fresh bread.'),'d6813a/ffe0ad',house],
    [t('Вишнёвый сад','Cherry grove'),70,78,'96 / 70 / −112','Nari',t('За розовыми кронами спрятан общий склад саженцев. Если срубите дерево, посадите на его месте новое.','A sapling exchange hides among the pink blossoms. If you chop down a tree, plant another in its place.'),'5d3957/efbb96',flower]
  ];
  const avatar=p=>pixel(['00000000','00000000','00100100','01111110','11233211','12411421','11111111','11133111'],[...p[6].split('/'),'fffdf0','d79279','345957']);
  const features=[
    [house,t('Общая деревня','Shared village'),t('Крыши из вишни, тихие улочки и свободные участки у реки. Первый дом строим вместе.','Cherry rooftops, quiet streets and open riverside plots. We build your first house together.')],
    [cherry,t('Живой рынок','Local market'),t('Открывайте свои лавки и торгуйтесь с соседями. В ходу алмазы, бартер и добрые дела.','Open your own stall and strike a bargain. We trade in diamonds, goods and small favors.')],
    [heart,t('Игра на доверии','Built on trust'),t('Без приватов и телепортов. Незваные гости остаются за дверью благодаря белому списку.','No land claims or teleports. A whitelist keeps uninvited guests out of the village.')]
  ];
  const title=t('Карта деревни','Village map'), join=t('Подать заявку','Apply to join');
  root.innerHTML=`
   <div class="bc-top" id="bc-top">
    <a class="bc-logo" href="#bc-top">${flower}Bloomcraft</a>
    <div class="bc-nav"><a href="#bc-life">${t('О сервере','About')}</a><a href="#bc-map">${title}</a><button data-rules>${t('Правила','Rules')}</button></div>
    <button class="bc-action" data-join>${join}${arrow}</button>
   </div>
   <div class="bc-hero"><div>
    <div class="bc-cap"><i></i>${t('Сезон 04','Season 04')} <span>•</span> Java 1.21.4</div>
    <h1>${t('Свой дом<br><em>у реки.</em>','Your home<br><em>by the river.</em>')}</h1>
    <p>${t('Ванильное выживание в долине цветущих вишен. Здесь знают соседей по имени и строят на совесть.','Vanilla survival in a valley of cherry blossoms. A place to know your neighbors and build something that lasts.')}</p>
    <div class="bc-buttons"><button class="bc-action" data-join>${t('Стать жителем','Join the village')}${arrow}</button><a href="#bc-map">${mapIcon}${title}</a></div>
   </div>
   <a class="bc-pop" href="#bc-map">${places.slice(0,3).map(avatar).join('')}<b>${t('24 игрока в сети','24 players online')}</b></a>
   </div>
   <section id="bc-life">${features.map(([art,name,body])=>`<div>${art}<div><h2>${name}</h2><p>${body}</p></div></div>`).join('')}</section>
   <section id="bc-map"><h2>${title}</h2>
   <div class="bc-atlas"><div class="bc-canvas"><canvas width="160" height="96" aria-hidden="true"></canvas>
      ${places.map(([name,x,y],i)=>`<button style="left:${x}%;top:${y}%" data-place="${i}" aria-label="${name}">${i+1}</button>`).join('')}
   </div><div class="bc-card">
     <div class="bc-tabs">${places.map(([name],i)=>`<button data-place="${i}">${i+1} · ${name}</button>`).join('')}</div>
     <div class="bc-info" aria-live="polite"></div></div>
   </div></section>
   <div class="bc-end"><div>${flower}<h2>${t('До встречи в долине!','See you in the valley!')}</h2></div>
   <div><button data-rules>${t('Правила','Rules')}</button><button class="bc-action" data-join>${join}${arrow}</button></div></div>
   <dialog class="bc-dialog" aria-labelledby="bc-title"><button class="bc-close" aria-label="${t('Закрыть','Close')}">${icon('M6 6l12 12M6 18 18 6')}</button>
   <h2 id="bc-title"></h2><div class="bc-body"></div></dialog>`;
  function show(i) {
    root.querySelectorAll('[data-place]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.place)===i)));
    const p=places[i];
    $('.bc-info').innerHTML=`<h3>${p[0]}</h3><small>X / Y / Z &nbsp; ${p[3]}</small><p>${p[5]}</p><div>${avatar(p)} ${t('Здесь живёт','Resident')} <strong>${p[4]}</strong></div>`;
  }
  show(1);
  // Seeded block map of the village.
  const pen=$('.bc-canvas canvas').getContext('2d');
  let seed=3185;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  function rect(x,y,w,h,color){pen.fillStyle='#'+color;pen.fillRect(x,y,w,h)}
  for(let y=0;y<96;y++)for(let x=0;x<160;x++){
    const river=Math.abs(86-x+13*Math.sin((56-y)/11)-y/13);
    const shade=Math.abs(80-x)+Math.abs(46-y)+rnd()*8;
    const c=river<5?'67afcd':river<8?'83c9d6':river<9?'fce6a1':shade>85?'75a254':shade>60?'94b960':'b9cc70';
    rect(x,y,1,1,rnd()<.1&&river>10?'a3c765':c);
    if(shade>78&&rnd()<.06&&river>12){
      rect(x,y-3,3,5,'528b45');rect(x+1,y-5,1,4,'447144');
    }
    if(x>98&&x<154&&y>65&&y<90&&rnd()<.047) {
      rect(x,y,5,4,'ac676c');rect(x,y-1,5,4,'ed9998');rect(x+1,y-2,3,3,'ffb6aa');
    }
  }
  for(const [,x,y] of places) {
    const a=Math.round(x*1.6),b=Math.round(y*.96);
    for(let i=0;i<60;i++)rect(Math.round(a+(86-a)*i/60),Math.round(b+(57-b)*i/60),3,3,'e4c07c');
    if(a===86)continue;
    for(let i=0;i<6;i++) {
      const px=a+Math.floor(rnd()*30)-15,py=b+Math.floor(rnd()*28)-14;
      rect(px,py,8,7,'664431');rect(px,py,8,4,'b25536');rect(px,py,8,1,'eb9256');
      rect(px+3,py+5,2,2,'ffd17b');
    }
  }
  for(let i=0;i<25;i++)rect(75+i,55,1,7,i%4?'b8864a':'885833');
  const modal=$('dialog'), body=$('.bc-body');
  function open(rules){
    $('#bc-title').textContent=rules?t('Правила долины','Valley rules'):join;
    body.innerHTML=rules?`<ol><li>${t('Спросите разрешения, прежде чем менять чужую постройку.','Ask before altering a neighbor’s build.')}</li><li>${t('В сундуках с табличкой «Общее» берите только то, что нужно. Остальные сундуки личные.','Only take what you need from chests marked “Shared”. Other chests are private.')}</li><li>${t('Отключайте автоматические фермы перед выходом из игры.','Switch off automated farms before logging out.')}</li><li>${t('Не используйте читы и дюпы. Если нашли ошибку, сообщите команде.','Play fair. Report bugs and avoid cheats or duplication glitches.')}</li></ol><button class="bc-action" data-join>${join} ${arrow}</button>`:`
    <p>${t('Демонстрация анкеты. Ответы остаются на этой странице и никуда не отправляются.','Application preview. Your answers stay on this page and are never submitted.')}</p>
    <form><label>${t('Игровой ник','In-game name')}<input maxlength="16" minlength="3" required pattern="[a-zA-Z0-9_]{3,16}" title="${t('3–16 символов, латиница, цифры и _','3–16 letters A–Z, digits and _')}" placeholder="Maple_7" autocomplete="off"></label>
    <label>${t('Что построите в деревне?','What will you build?')}<textarea rows="3" maxlength="280" required placeholder="${t('Может, пекарню у мельницы?','A bakery beside the mill?')}"></textarea></label>
    <button class="bc-action">${t('Посмотреть заявку','Preview application')} ${arrow}</button></form>
    <div hidden class="bc-preview"><h3></h3><p></p><button class="bc-action">${t('Изменить','Edit')}</button></div>`;
    if(!modal.open)modal.showModal();
    if(rules)return;
    const preview=$('.bc-preview'),form=$('.bc-body form');
    form.onsubmit=e=>{
      e.preventDefault();
      if(!form.elements[1].value.trim()){form.elements[1].focus();return;}
      $('.bc-preview h3').textContent=form.elements[0].value;
      $('.bc-preview p').textContent=form.elements[1].value;
      form.hidden=true;preview.hidden=false;$('.bc-preview button').focus();
    };
    $('.bc-preview button').onclick=()=>{form.hidden=false;preview.hidden=true;form.elements[0].focus()};
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-place'))show(+b.dataset.place);
    if(b.hasAttribute('data-join'))open(false);
    if(b.hasAttribute('data-rules'))open(true);
    if(b.matches('.bc-close'))modal.close();
  });
})();
