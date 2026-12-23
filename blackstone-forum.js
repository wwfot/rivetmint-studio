(() => {
  const root=document.getElementById('demo');
  const t=(ru,en)=>document.documentElement.lang==='ru'?ru:en;
  const esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const icons={
    mark:'M1 1h5v4h4V1h4v4h4V1h5v14h-3v3h-3v3h-3v-9h-4v9H7v-3H4v-3H1z',
    flag:'M4 2h3v2h9V2h5v11h-5v2H7v7H4z',
    chat:'M2 3h20v15H9v2H7v2H4v-4H2zm3 3v9h14V6z',
    sword:'M15 2h7v7h-3v3h-3v3h-3v2h2v3h-4v-2H8v2H6v2H2v-4h2v-2h2v-3H4V9h3v2h2V8h3V5h3z',
    coin:'M8 2h8v3h4v3h2v8h-2v3h-4v3H8v-3H4v-3H2V8h2V5h4zm2 5v10h4V7z',
    pick:'M1 3h12v2h4v2h2v4h2v12h-2v-4h-2v-4h-2v-2h-2v3h-3v3H7v3H2v-5h3v-3h3v-3h3V9H9V7H5V5H1z',
    all:'M2 2h9v9H2zm11 0h9v9h-9zM2 13h9v9H2zm11 0h9v9h-9z',
    plus:'M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z',
    save:'M4 2h16v20h-3v-2h-3v-2h-4v2H7v2H4zm3 3v11h3v-2h4v2h3V5z',
    saved:'M4 2h16v20h-3v-2h-3v-2h-4v2H7v2H4z',
    search:'M6 2h9v2h3v3h2v7h-2v2h2v2h2v4h-4v-2h-2v-2h-2v2H6v-2H3v-3H1V7h2V4h3zm1 3v2H4v7h3v3h7v-3h3V7h-3V5z'
  };
  const icon=id=>'<svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="'+icons[id]+'"/></svg>';
  const people=[
    ['Crucible','ff5728','6b211f','191b25','Admin'],
    ['Mochi','ffbbdb','e67b99','ffc4a5',t('Картограф','Cartographer')],
    ['Hexwire','62e5df','1a586d','15334a',t('Инженер','Engineer')],
    ['Quartz','ad92ff','6040a6','332442',t('Торговец','Merchant')],
    ['Oakling','a4db78','448067','edbd92',t('Строитель','Builder')],
    ['Blitz','ffcf60','b56729','573938',t('Разведчик','Scout')],
    ['Rook','94c7ff','4c5c8a','fcd5bc',t('Игрок','Player')]
  ];
  const me=6;
  function avatar(i){
    const [,a,b,c]=people[i];
    const hair=['22222222232222321222222123200232','21111112112111121111112121110012','22211222221331221222222132000023','32222223221221222111111212211221','11221121211111221211112121121012','32222223211111121121121122222222','11112211121112112211211221120122'][i];
    const mask=i%2?'20000002044114400000000002200220':'22000022231111322222222232222223';
    const pixels=(hair+mask).split('').map((v,n)=>'<rect x="'+n%8+'" y="'+Math.floor(n/8)+'" width="1" height="1" fill="#'+([c,a,b,'13131b','432b40'][+v])+'"/>').join('');
    return '<svg class="bf-face" aria-hidden="true" viewBox="0 0 8 8" shape-rendering="crispEdges">'+pixels+'</svg>';
  }
  const cats=[
    [t('Все разделы','All sections'),'all','dddddf'],
    [t('Новости','News'),'flag','ff804a'],
    [t('Общение','General'),'chat','8eb4ff'],
    [t('Кланы','Clans'),'sword','d69bff'],
    [t('Торговля','Trading'),'coin','efc358'],
    [t('Гайды','Guides'),'pick','6adbb7']
  ];
  const threads=[];
  function topic(user,cat,age,name,body,...replies){
    threads.push({id:threads.length,user,cat,age,name,body,replies,saved:false});
  }
  topic(0,1,1,t('Сезон IV · Открытие Пепельного предела','Season IV · The Ash Frontier opens'),
    t('В пятницу в 19:00 МСК граница Верхнего мира сдвинется с 20 до 30 тысяч блоков. В новых землях появятся разрушенные форты с тайниками. Первый час порталы в новой зоне отключены. Запасайтесь фейерверками!','On Friday at 16:00 UTC the Overworld border expands from 20,000 to 30,000 blocks. Look for ruined forts with hidden caches. Portals in the new zone will be disabled for the first hour. Bring rockets!'),
    [1,t('Карта Нижнего мира тоже расширится?','Is the Nether expanding too?')],
    [0,t('Да, до 3750 блоков от центра по каждой оси.','Yes, to 3,750 blocks from the center along each axis.')]);
  topic(2,5,4,t('Ледовая трасса в Незере без потери скорости','A Nether ice highway without losing speed'),
    t('Ведите прямую полосу синего льда шириной в два блока. По бокам оставьте по блоку воздуха, затем ставьте ограждение. Перед выходом делаю девять блоков обычного пола для торможения и карман для лодок.','Lay a straight strip of blue ice two blocks wide. Leave a block of air on each side before adding guardrails. I use nine blocks of regular floor to brake and a small boat bay before the exit.'),
    [4,t('Как защитить дорогу от гастов?','How do you keep ghasts away?')],
    [2,t('Закрываю тоннель камнем и делаю потолок на высоте трёх блоков.','I use stone walls and put a roof three blocks above the ice.')],
    [5,t('У нас ещё есть запасной выход в каждой сотне блоков.','We also built an emergency exit every hundred blocks.')]);
  topic(5,3,12,t('[RIFT] Ищем двух строителей на северный рубеж','[RIFT] Two builders wanted for the northern front'),
    t('Ставим сеть небольших перевалочных баз к открытию границы. Материалы и шалкеры выдаём. Играем вечером. Кто любит строить в стиле заброшенных шахт?','We’re building a chain of outposts ahead of the border expansion. We supply materials and shulkers. Evening sessions. Anyone here into abandoned mineshaft builds?'),
    [4,t('Могу взять на себя входы и внутренний свет.','I can handle entrances and interior lighting.')]);
  topic(3,4,18,t('Меняю 6 шалкеров обсидиана на элитры','Trading 6 shulkers of obsidian for elytra'),
    t('Нужны две пары с починкой. Меняюсь порциями по три ящика за пару. Встреча у западного выхода с ледовой трассы.','Looking for two pairs with Mending. Three boxes per pair. Meet at the western exit of the ice highway.'),
    [1,t('Есть одна пара, но надо починить.','I have one pair that needs repairs.')],[3,t('Подходит, опыт есть.','Works for me, I have XP.')]);
  topic(1,2,31,t('Где заканчивается южная ветка метро?','Where does the southern metro line end?'),
    t('Делаю карту общественных тоннелей. После станции «Базальт» рельсы обрываются. Кто-нибудь знает, где продолжение?','I’m mapping the public tunnels. The rails stop just past Basalt Station. Does anyone know where the line resumes?'),
    [2,t('Спустись на 12 блоков у синего фонаря.','Go down 12 blocks at the blue lantern.')]);
  topic(4,5,55,t('Как спрятать свет в постройке из чернита','Hiding light sources in blackstone builds'),
    t('Под узором из чёрных ковров у меня спрятаны морские фонари. На стенах ставлю светокамень за люками из тёмного дуба. Покажите свои варианты!','I hide sea lanterns under black carpet patterns, then tuck glowstone behind dark oak trapdoors along the walls. What are your tricks?'));
  root.innerHTML=`
    <div class="bf-bar"><div class="bf-row"><button data-home class="bf-brand">${icon('mark')}BLACKSTONE</button>
    <div class="bf-nav"><button data-home>${t('Форум','Forum')}</button><button data-users>${t('Игроки','Players')}</button><button data-saved>${icon('save')}${t('Закладки','Bookmarks')}</button></div>
    <button class="bf-user" data-user="6">${avatar(me)}<span>Rook</span></button></div></div>
    <div class="bf-banner"><div class="bf-row"><small>${t('АНАРХИЯ　/　СЕЗОН IV','ANARCHY　/　SEASON IV')}</small>
    <h1>${t('Форум игроков','Player forum')}</h1>
    <button class="bf-cta" data-create>${icon('plus')}${t('Новая тема','New thread')}</button></div></div>
    <div class="bf-grid bf-row">
    <div class="bf-aside"><label>${icon('search')}<input type="search" placeholder="${t('Поиск по форуму','Search the forum')}" aria-label="${t('Поиск по форуму','Search the forum')}"></label>
    <div class="bf-cats"><h2>${t('Разделы','Sections')}</h2>${cats.map(([name,id,color],i)=>'<button data-cat="'+i+'" style="--accent:#'+color+'">'+icon(id)+name+'<span></span></button>').join('')}</div></div>
    <section class="bf-list" aria-live="polite"></section></div>
    <dialog class="bf-pop"><button class="bf-x" aria-label="${t('Закрыть','Close')}">×</button><div></div></dialog>`;
  const q=s=>root.querySelector(s), list=q('.bf-list'), pop=q('dialog'), search=q('input');
  let category=0,mode='home',hot=false,active;
  const userLink=i=>'<button class="bf-user" data-user="'+i+'">'+avatar(i)+people[i][0]+'</button>';
  const ago=n=>n?t(n+' мин назад',n+' min ago'):t('только что','just now');
  const tag=i=>'<button data-cat="'+i+'" style="--accent:#'+cats[i][2]+'" class="bf-tag">'+cats[i][0]+'</button>';
  const bookmark=x=>'<button class="bf-save" data-pin="'+x.id+'" aria-label="'+t('Закладка','Bookmark')+'" aria-pressed="'+x.saved+'">'+icon(x.saved?'saved':'save')+'</button>';
  const count=i=>threads.filter(x=>!i||x.cat===i).length;
  function refresh(){
    root.querySelectorAll('.bf-cats button').forEach((el,i)=>{
      el.classList.toggle('on',i===category&&!active&&mode==='home');
      el.querySelector('span').textContent=count(i);
    });
    [...root.querySelectorAll('.bf-nav button')].forEach((b,i)=>b.classList.toggle('on',['home','users','saved'][i]===mode));
    if(active){
      const x=active;
      list.innerHTML='<button data-back>← '+t('К списку','Back to list')+'</button><article>'+tag(x.cat)+bookmark(x)+'<h2>'+esc(x.name)+'</h2>'+
        [[x.user,x.body],...x.replies].map(([i,msg])=>'<div class="bf-comment">'+userLink(i)+'<small>'+people[i][3]+'</small><p>'+esc(msg)+'</p></div>').join('')+
        '<button class="bf-cta" data-reply>'+t('Ответить','Reply')+'</button></article>';
      return;
    }
    const term=search.value.toLowerCase().trim();
    if(mode==='users'){
      list.innerHTML='<h2>'+t('Игроки','Players')+'</h2>'+people.map((p,i)=>'<div class="bf-line">'+userLink(i)+'<span>'+p[3]+'</span></div>').join('');
      return;
    }
    const items=threads.filter(x=>(mode!=='saved'||x.saved)&&(!category||category===x.cat)&&[x.name,x.body,people[x.user][0],...x.replies.map(r=>r[1])].join(' ').toLowerCase().includes(term));
    if(hot)items.sort((a,b)=>b.replies.length-a.replies.length);
    list.innerHTML='<div class="bf-sort"><h2>'+(mode==='saved'?t('Закладки','Bookmarks'):t('Темы','Threads'))+'</h2><button class="'+(!hot?'on':'')+'" data-sort="0">'+t('Новые','Latest')+'</button><button class="'+(hot?'on':'')+'" data-sort="1">'+t('Обсуждаемые','Most replies')+'</button></div><div class="bf-threads">'+
      (items.map(x=>`<div class="bf-topic"><button data-user="${x.user}" aria-label="${people[x.user][0]}">${avatar(x.user)}</button><div><button data-topic="${x.id}">${esc(x.name)}</button><div class="bf-meta">${tag(x.cat)}<button data-user="${x.user}">${people[x.user][0]}</button> · ${ago(x.age)}</div></div><button data-topic="${x.id}" aria-label="${t('Ответы','Replies')} ${x.replies.length}">${icon('chat')}${x.replies.length}</button>${bookmark(x)}</div>`).join('')||'<p>'+t('Здесь пока нет тем.','No threads here yet.')+'</p>')+'</div>';
  }
  function show(html){
    pop.querySelector('div').innerHTML=html;
    pop.showModal();
  }
  function compose(reply){
    const title=reply?t('Ответить','Reply'):t('Новая тема','New thread');
    show(`<h2>${title}</h2><form>${reply?'':'<select aria-label="'+t('Раздел','Section')+'">'+cats.map(([c],i)=>i>1?'<option value="'+i+'" '+(category===i?'selected':'')+'>'+c+'</option>':'').join('')+'</select><input required maxlength="90" pattern=".*\\S.*" placeholder="'+t('Заголовок','Title')+'">'}<textarea maxlength="1500" rows="5" required placeholder="${t('Ваше сообщение','Your message')}"></textarea><p>${t('Демо. Сообщение останется только на этой странице до её обновления.','Demo. Messages stay on this page until you reload it.')}</p><button class="bf-cta">${t('Добавить в демо','Add to demo')}</button></form>`);
    const form=pop.querySelector('form');
    form.onsubmit=e=>{
      e.preventDefault();
      const body=form.querySelector('textarea').value.trim();
      if(!body)return;
      if(reply)active.replies.push([me,body]);
      else{
        topic(me,+form.querySelector('select').value,0,form.querySelector('input').value.trim(),body);
        active=threads.pop(); threads.unshift(active); mode='home';category=0;search.value='';hot=false;
      }
      pop.close();refresh();
      if(reply)q('[data-reply]').scrollIntoView({block:'center'});
      else list.scrollIntoView();
    };
  }
  search.oninput=()=>{mode='home';active=null;refresh()};
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.closest('form'))return;
    const d=b.dataset;
    if(b.classList.contains('bf-x'))return pop.close();
    if('user' in d){
      const i=+d.user;
      const posts=threads.filter(x=>x.user===i||x.replies.some(r=>r[0]===i));
      return show(avatar(i)+'<h2>'+people[i][0]+'</h2><p>'+people[i][3]+'</p><h3>'+t('Участие в темах','Activity')+'</h3>'+ (posts.map(x=>'<button data-topic="'+x.id+'">'+esc(x.name)+'</button>').join('')||'<p>'+t('Нет сообщений','No posts yet')+'</p>'));
    }
    if('reply' in d||'create' in d)return compose('reply' in d);
    if('pin' in d){
      const item=threads.find(x=>x.id===+d.pin);
      item.saved=!item.saved;
    }else if('sort' in d)hot=!!+d.sort;
    else if('topic' in d){active=threads.find(x=>x.id===+d.topic);pop.close();}
    else if('back' in d)active=null;
    else {active=null;mode='users' in d?'users':'saved' in d?'saved':'home';category=+d.cat||0;search.value='';}
    refresh();
    if(!('pin' in d)&&!('sort' in d))list.scrollIntoView({block:'start'});
  });
  refresh();
})();
