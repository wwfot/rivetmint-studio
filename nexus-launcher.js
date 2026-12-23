(()=>{
 const root=document.querySelector('#demo'),ru=document.documentElement.lang==='ru',t=(a,b)=>ru?a:b;
 const icons={
  play:'M6 4v16l13-8z',box:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10m-5-17 9 5',
  prefs:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  user:'M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  next:'M5 19 19 5M6 5h13v13',close:'M5 5l14 14m0-14L5 19',signal:'M4 20v-3m5 3v-8m5 8V8m5 12V4',right:'M9 6l6 6-6 6',
  tick:'M4 12l5 5L20 6'
 };
 const icon=k=>'<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
 const worlds=[
  ['nexus','Neon Core','Tech • 1.20.1',482,'#48f2fd',t('Постройте фабрику над облаками. Соедините цеха монорельсом и запустите реактор в центре мегаполиса.','Build a factory above the clouds. Connect the workshops by monorail and fire up the reactor in the heart of the city.'),'Forge','Create','Applied Energistics 2','Mekanism'],
  ['frostveil','Frostveil','RPG • 1.20.1',238,'#82c7ff',t('Пройдите через перевал до Колыбели льда. В подземельях цитадели проснулся последний хранитель.','Cross the pass to the Cradle of Ice. The last guardian has awakened in the depths of the citadel.'),'Fabric','Better Combat','Spell Engine','Trinkets'],
  ['aetheria','Aetheria','SkyBlock • 1.19.2',156,'#ffcb71',t('Разбейте сад на парящем острове и наладьте торговлю с соседями. Дирижабль королевства уже в пути.','Grow a garden on a floating island and trade with the neighbours. The royal airship is already on its way.'),'Forge','Botania','Create','Farmer’s Delight']
 ];
 const updates=[
  [0,t('Обновление','Update'),t('Линия 07. Первый монорельс','Line 07. The first monorail'),t('Восточный порт и реактор теперь соединяет грузовая ветка. На станции под центральной площадью возьмите контракт на перевозку меди. Загрузите 16 слитков в вагон и включите отправку. За первый рейс диспетчер выдаст чертёж своего депо.','A freight line now connects the eastern port and the reactor. Pick up a copper delivery at the station below the main square. Load 16 ingots and dispatch the train. The dispatcher will reward your first run with a depot blueprint.')],
  [1,t('Событие','Event'),t('Охота за ледяным сердцем','Hunt for the frozen heart'),t('Соберите группу из четырёх игроков у северного моста. Один несёт факел, остальные защищают его от ледяных духов. Доведите огонь до алтаря за восемь минут, чтобы открыть тайную комнату хранителя.','Meet at the north bridge in a party of four. One player carries a torch while the others protect them from ice spirits. Bring the flame to the altar in eight minutes to unlock the guardian’s secret chamber.')],
  [2,t('Гайд','Guide'),t('Первые дни на острове','First days on the island'),t('Сохраните саженцы с первого дерева и соберите дождевую воду в бочку. Посадите пшеницу у источника воды. Когда пришвартуется дирижабль, обменяйте восемь снопов на билет до рыночной площади.','Save saplings from your first tree and collect rainwater in a barrel. Plant wheat by the water source. When the airship docks, trade eight bundles for a ticket to the market square.')]
 ];
 let current=0,skin=0,ram=6,full=true,optional=worlds.map(()=>[true,false]),timer;
 const palette=['#4ceffc','#b59cff','#fc9d55'];
 const avatar=large=>'<svg class="nx-skin" aria-hidden="true" viewBox="0 0 16 '+(large?32:16)+'" shape-rendering="crispEdges" style="color:'+palette[skin]+'"><g transform="'+(large?'translate(4 0)':'scale(2)')+'"><path fill="#d39164" d="M0 0h8v8H0z"/><path fill="#ffd2a6" d="M1 3h6v4H1z"/><path fill="#303457" d="M0 0h8v5H7V3H5v1H4V3H1v2H0z"/><path fill="#141727" d="M0 0h8v1H4v1H2v1H0zM2 5h1v1H2zM5 5h1v1H5z"/><path fill="currentColor" d="M6 1h2v1H6zM0 4h1v2H0zM7 4h1v2H7z"/><path fill="#343758" d="M-4 8h16v12H-4zM0 20h8v12H0z"/><path fill="#1a1b31" d="M0 8h8v12H0zM4 20h4v11H4z"/><path fill="#ffc899" d="M-4 17h4v3h-4zM8 17h4v3H8z"/><path fill="currentColor" d="M-4 8h16v2H-4zM2 10h4v1H2zM-4 15h4v1h-4zM8 15h4v1H8zM0 30h8v2H0zM2 12h1v3H2zM5 12h1v3H5z"/></g></svg>';
 const mods=t('Моды','Mods'),prefs=t('Настройки','Settings'),profile=t('Профиль','Profile'),play=t('Играть','Play');
 root.innerHTML=`<div class="nx"><div class="nx-top">
 <div class="nx-brand"><svg width="39" height="35" viewBox="0 0 39 35" aria-hidden="true"><path fill="#50efff" d="M1 33 8 2h7l12 18 4-18h7l-7 31h-7L12 15 8 33z"/><path fill="#fff" d="M16 2h10l-2 10zM23 33H13l2-10z"/></svg>NEXUS</div>
 <div class="nx-tools"><button data-act="mods" aria-label="${mods}">${icon('box')}<span>${mods}</span></button><button data-act="prefs" aria-label="${prefs}">${icon('prefs')}<span>${prefs}</span></button></div>
 <button data-act="user" aria-label="${profile}"></button>
 </div><div class="nx-main"><div class="nx-side"><h2>${t('Мои сборки','My modpacks')}</h2><div class="nx-list"></div>
 <div class="nx-info"><i></i>${t('Системы в норме','All systems online')}<small>NEXUS Launcher　v.3.8</small></div></div>
 <div class="nx-content"><div class="nx-cover"></div>
 <h2>${t('Новости проекта','Network news')}</h2><div class="nx-news">${updates.map(([id,tag,title],i)=>`<button data-act="news" data-id="${i}"><img src="assets/${worlds[id][0]}.webp" alt=""><span style="color:${worlds[id][4]}">${tag}</span><b>${title} ${icon('next')}</b></button>`).join('')}</div>
 </div></div><dialog aria-labelledby="nx-h"></dialog></div>`;
 const $=sel=>root.querySelector(sel),dialog=$('dialog');
 function showProfile(){$('[data-act=user]').innerHTML=avatar()+`<b>PixelFox<small>${profile}</small></b>`+icon('right')}
 function render(){
  const [img,title,line,players,color,pitch,engine]=worlds[current];
  $('.nx').style.setProperty('--neon',color);
  $('.nx-list').innerHTML=worlds.map(([img,title,line],i)=>`<button data-act="world" data-id="${i}" aria-pressed="${current===i}"><img src="assets/${img}.webp" alt=""><b>${title}<small>${line}</small></b></button>`).join('');
  $('.nx-cover').style.backgroundImage='url(assets/'+img+'.webp)';
  $('.nx-cover').innerHTML=`<div class="nx-chip">${icon('signal')}${players} / 800</div><div class="nx-tag">${line.split(' ')[0]}　/　${engine} ${line.split(' ')[2]}</div><h1>${title}</h1><p>${pitch}</p><button class="nx-play" data-act="play">${icon('play')}${play}</button>`;
 }
 function toggle(id,label,value){return `<label class="nx-option">${label}<input type="checkbox" data-index="${id}" ${value?'checked':''}></label>`}
 function open(title,html){
  dialog.innerHTML=`<button class="nx-x" data-act="close" aria-label="${t('Закрыть','Close')}">${icon('close')}</button><h2 id="nx-h">${title}</h2>`+html;
  if(!dialog.open)dialog.showModal();
 }
 dialog.onclose=()=>clearTimeout(timer);
 root.addEventListener('change',e=>{
  if(e.target.type==='checkbox'){
   const k=e.target.dataset.index;
   if(k==='full')full=e.target.checked;else optional[current][k]=e.target.checked;
  }
 });
 root.addEventListener('input',e=>{
  if(e.target.type==='range'){ram=+e.target.value;$('output').value=ram+' GB'}
 });
 root.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  const {act,id}=btn.dataset;
  const [img,name,line,,,pitch,engine,...core]=worlds[current];
  if(act==='close')dialog.close();
  if(act==='world'){
   if(dialog.open)dialog.close();
   current=+id;render();$('[data-act=world][aria-pressed=true]').focus({preventScroll:true});
  }
  if(act==='news'){
   const [key,,title,body]=updates[id];
   open(title,`<img class="nx-banner" alt="" src="assets/${worlds[key][0]}.webp"><p>${body}</p><button data-act="world" data-id="${key}" class="nx-play">${t('Выбрать','Select')} ${worlds[key][1]} ${icon('right')}</button>`);
  }
  if(act==='mods')open(mods+' · '+name,`<small>${t('Ядро сборки','Core mods')} · ${engine}</small>`+core.map(m=>`<div class="nx-option">${m}${icon('tick')}</div>`).join('')+`<br><small>${t('По желанию','Optional')}</small>`+['JourneyMap','AppleSkin'].map((m,k)=>toggle(k,m,optional[current][k])).join(''));
  if(act==='prefs')open(prefs,`<label class="nx-option">${t('Выделено памяти','Memory allocation')}<output>${ram} GB</output></label><input type="range" min="2" max="16" value="${ram}" aria-label="RAM">${toggle('full',t('Полный экран','Fullscreen'),full)}<br><small>${t('Настройки действуют только в этом демо до обновления страницы.','These demo settings reset when you refresh the page.')}</small>`);
  if(act==='user'||act==='skin'){
   if(act==='skin'){skin=+id;showProfile()}
   open('PixelFox',`<div class="nx-character">${avatar(true)}</div><p>${t('Цвет костюма','Suit colour')}</p><div class="nx-colors">${palette.map((c,i)=>`<button data-act="skin" data-id="${i}" style="background:${c}" aria-label="${t(['Лёд','Сирень','Манго'][i],['Ice','Lilac','Mango'][i])}" aria-pressed="${skin===i}">${skin===i?icon('tick'):''}</button>`).join('')}</div>`);
   if(act==='skin')$('[data-act=skin][aria-pressed=true]').focus();
  }
  if(act==='play'){
   open(name,`<img class="nx-banner" src="assets/${img}.webp" alt=""><small>${engine} · ${ram} GB · ${full?t('Полный экран','Fullscreen'):t('Оконный режим','Windowed')} · ${mods} · ${core.length+optional[current].filter(Boolean).length}</small><p aria-live="polite"></p><progress max="3" value="0"></progress><small>${t('Имитация запуска. Файлы не скачиваются.','Launch simulation. No files are downloaded.')}</small>`);
   const steps=[t('Проверка сборки','Checking modpack'),t('Загрузка модов','Loading mods'),t('Вход в мир','Joining world'),t('Готово! Демо завершено.','Ready! Demo complete.')];
   let stage=0;
   function advance(){
    $('dialog p').textContent=steps[stage];$('progress').value=stage;
    if(stage++<3)timer=setTimeout(advance,850);
    else dialog.insertAdjacentHTML('beforeend',`<button class="nx-play" data-act="close">${t('В лаунчер','Back to launcher')}</button>`);
   }
   advance();
  }
 });
 showProfile();render();
})();
