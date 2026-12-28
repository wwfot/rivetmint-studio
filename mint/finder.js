(()=>{
 const $=q=>document.querySelector(q),lang=document.documentElement.lang;
 const t=(ru,en)=>lang==='ru'?ru:en;
 const finder=$('#finder'),input=$('#finder input'),results=$('.matches');
 const tabs=[...finder.querySelectorAll('.segments button')];
 const suffix=t('.html','-en.html');
 const normalize=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,' ').trim();
 const keywords={bedrock:"бедрок аддоны bds add-ons script api behavior packs Аддоны для Bedrock Bedrock Add-Ons Предметы, существа и игровые события для Bedrock Edition. Custom items, entities and events for Bedrock Edition.",minigames:"дуэли дуэль duels pvp parkour matchmaking миниигры uhc Мини-игры Minigames Матчи на Paper, очереди, арены и рейтинговые сезоны. Paper matches, queues, arenas and ranked seasons.",infra:"devops vds vps docker linux redis mysql postgresql сеть прокси бэкапы velocity Резервная копия мира World backup инфраструктура Infrastructure Linux, сети Velocity, базы данных, мониторинг и резервные копии. Linux, Velocity networks, databases, monitoring and backups.",textures:"ресурспак текстурпак resource pack pixel art gui hud custom model data Ресурспаки Resource Packs Пиксельные текстуры, шрифты, иконки и игровые интерфейсы. Pixel textures, fonts, icons and inventory interfaces.",models:"blockbench 3d 3д моделирование риггинг анимация 3D-модели 3D Models Оружие, косметика, мебель и анимированные мобы в Blockbench. Weapons, cosmetics, furniture and animated mobs in Blockbench.",builds:"билдинг постройки спавн лобби арены spawn lobby hub maps builds Карты и постройки Maps & Builds Спавны, хабы, арены, города и подземелья для игровых режимов. Spawns, hubs, arenas, cities and dungeons.",terrain:"терраформинг ворлдпейнтер worldpainter мир ландшафт биомы генерация Ландшафт и миры Terraforming Острова, горные хребты, речные долины и биомы для Survival и RPG. Islands, mountain ranges, river valleys and biomes for Survival and RPG.",gamedesign:"game design gdd лор баланс экономика прогрессия Геймдизайн Game Design Правила режима, экономика, квесты и прогрессия сезона. Game rules, economy, quests and season progression.",marketing:"маркетинг продвижение контент seo запуск smm Продвижение Marketing План запуска, страницы мониторингов и контент для соцсетей. Launch planning, server listings and social content.",support:"техподдержка сопровождение maintenance обновления поддержка Сопровождение Maintenance Обновления, подготовка вайпов и помощь администрации. Version updates, wipe preparation and admin support.",
  packs:'сборка сервер paper smp survival',video:'видео анимация трейлер ролик промо trailer promo animation',
  design:'дизайн лого баннер текстурпак скин меню resource pack texture logo model',
  'plugins-custom':'плагин kotlin folia purpur spigot bungeecord квест джава java plugin development java edition плагины paper velocity экономика plugin quest',
  mods:'моды фэбрик фабрик mod development fabric neoforge',web:'сайт разработка website',bots:'бот discord дискорд telegram телеграм',
  performance:'лаги tps lag',qa:'bedrock бедрок эдишн кроссплей crossplay java edition баги тест дюпы testing bugs',audit:'защита аудит security'
 };
 const businessTerms={
   shop:'shop ecommerce cart shopping магазин корзина',landing:'landing лендинг промо',
   web:'website site сайт разработка',brand:'branding identity logo бренд лого',ux:'design ui дизайн figma',
   bot:'telegram чатбот телеграм',booking:'reservation запись',apps:'app application приложение',
   security:'security защита безопасность',dashboard:'dashboard analytics аналитика'
 };
 const services=[];
 function add(data,branch,title,terms){
   const route=(branch===1?'minecraft':'business')+suffix+'#'+(branch===1?'':'service-')+data.id;
   const a=document.createElement('a');a.href=route;
   const text=document.createElement('span'),sector=document.createElement('small'),price=document.createElement('strong');
   sector.textContent=branch===1?'Minecraft':t('Бизнес','Business');
   text.append(sector,title);
   const rub=data.rub.toLocaleString('ru-RU')+' ₽',eur='€'+data.eur;
   price.textContent=t('от '+rub,'from '+eur);
   const secondary=document.createElement('small');secondary.textContent=t('или '+data.eur+' €','or '+rub);
   price.append(secondary);
   const illustration=document.createElement('i');
   const cols=branch===1?3:7,rows=branch===1?4:3;
   const cell=branch===1?data.art:window.businessServices.indexOf(data);
   illustration.style.backgroundPosition=(cell%cols)*100/(cols-1)+'% '+Math.floor(cell/cols)*100/(rows-1)+'%';
   illustration.className=branch===1?'mc':'biz';
   if(branch===1 && ['bedrock','minigames','infra','textures','models','builds','terrain','gamedesign','marketing','support'].includes(data.id))illustration.style.background='url(mint/'+data.id+'.svg) center / contain no-repeat';
   a.append(illustration,text,price);
   services.push({a,branch,title:normalize(title),tokens:normalize([title,sector.textContent,...terms].join(' '))});
 }
 for(const s of window.minecraftRates)add(s,1,s.name.replace('Rivetmint','RivetMint'),[keywords[s.id]||'',s.scope]);
 for(const s of window.businessServices)add(s,2,s[lang].name,[businessTerms[s.id]||"",s.ru.name,s.en.name,...s[lang].jobs,s[lang].intro]);
 let branch=0;
 function refresh(){
   const q=normalize(input.value);
   const matches=services.filter(s=>(!branch||branch===s.branch)&&q.split(' ').every(w=>s.tokens.includes(w)));
   if(q)matches.sort((a,b)=>Number(b.title.includes(q))-Number(a.title.includes(q)));
   tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===branch)));
   $('#finder output').textContent=matches.length+' / '+services.length;
   results.replaceChildren(...matches.map(s=>s.a));
   if(!matches.length){
     const reset=document.createElement('button');
     reset.textContent=t('Совпадений нет. Показать все услуги ↗','No matches. Show all services ↗');
     reset.onclick=()=>{input.value='';branch=0;refresh();input.focus()};
     results.append(reset);
   }
   results.scrollTop=0;
 }
 tabs.forEach((b,i)=>b.onclick=()=>{branch=i;refresh()});
 function open(){refresh();finder.showModal();input.focus()}
 $('.finder-launch').onclick=open;
 $('#finder .dismiss').onclick=()=>finder.close();
 finder.onclick=e=>{if(e.target===finder)finder.close()};
 input.oninput=refresh;
 document.addEventListener('keydown',e=>{
   if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$('dialog[open]')&&!e.target.matches('input,textarea')){
     e.preventDefault();open();return;
   }
   if(!finder.open||e.isComposing)return;
   const links=[...results.querySelectorAll('a')],i=links.indexOf(document.activeElement);
   if(e.key==='Enter'&&e.target===input){e.preventDefault();links[0]?.click()}
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     e.preventDefault();
     if(e.key==='ArrowUp'&&i<=0)input.focus();
     else links[i+(e.key==='ArrowDown'?1:-1)]?.focus();
   }
 });
 const hero=$('.hero');
 for(const [i,a] of [...document.querySelectorAll('.gateways a')].entries()){
   const enter=()=>hero.dataset.peek=i;
   const leave=()=>delete hero.dataset.peek;
   a.onpointerenter=e=>{if(e.pointerType==='mouse')enter()};
   a.onpointerleave=leave;
   a.onfocus=()=>{if(a.matches(':focus-visible'))enter()};
   a.onblur=leave;
 }
 window.addEventListener('pageshow',()=>delete hero.dataset.peek);
})();
