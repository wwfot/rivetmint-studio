(() => {
  const ru = document.documentElement.lang === 'ru';
  const t = (a,b) => ru ? a : b;
  const packs = {mc: [
    ['survival',['packs','design','qa'],
      t('Старт сервера выживания','Survival server launch'),
      t('Подготовим сервер на Paper к первым приглашениям. Проверим, что новый игрок может зайти, обустроить участок и вернуться к нему после выхода.', 'Get a Paper server ready for its first players. We check that a new player can join, claim land and return to it after logging out.'),
      t('Мир, спавн и защита участков на наших плагинах','World, spawn and land protection using our own plugins'),
      t('Иконка сервера и аватар для Discord','Server icon and Discord avatar'),
      t('Проверка пути новичка с отчётом об ошибках','A first-time player walkthrough and bug report')],
    ['season',['design','video','web'],
      t('Анонс сезона','Season announcement'),
      t('Дайте нам записи с сервера, дату старта и правила. Подготовим ролик для публикации и страницу, где игроки найдут всё для входа.', 'Send us your footage, launch date and rules. We’ll cut a teaser and build a page where players can find out how to join.'),
      t('Иконка сервера в двух размерах','Server icon in two sizes'),
      t('Монтаж тизера до 15 секунд из ваших записей','A teaser of up to 15 seconds edited from your footage'),
      t('Страница до пяти разделов с адресом сервера и ссылкой на Discord','A page with up to five sections, server address and Discord link')],
    ['quest',['plugins-custom','qa'],
      t('Первый квест','First quest'),
      t('Напишем плагин для Paper с одним заданием. Вы сможете сами менять цель и награду в настройках. Отдельно проверим прохождение квеста на вашей сборке.', 'We’ll write a Paper plugin for a single quest. You can edit the objective and reward in the config. We’ll also play through the quest on your build.'),
      t('Наш плагин, конфигурация и список прав','Our plugin, configuration file and permissions list'),
      t('Сохранение прогресса и защита от повторной награды','Saved progress and one-time rewards'),
      t('Отчёт по одному прохождению на вашей версии сервера','A test report for one run on your server version')],
    ['release',['audit','qa','performance'],
      t('Проверка перед открытием','Pre-launch review'),
      t('На тестовой копии проверим права и один важный игровой сценарий. По записи работы сервера разберём, из-за чего он замедлился и что стоит исправить в первую очередь.', 'On a test copy we’ll review permissions and run one key gameplay test. We’ll use a performance recording to investigate a slowdown and prioritise fixes.'),
      t('Таблица прав для трёх ролей','Permissions matrix for three roles'),
      t('Отчёт об ошибках в выбранном сценарии','Bug report for the agreed scenario'),
      t('Разбор одного замедления и план повторного замера','Analysis of one slowdown and a plan to measure it again')]
  ], biz: [
    ['brand',['brand','landing'],
      t('Запуск бренда','Brand launch'),
      t('Если вы открываете дело и уже знаете, что предложить клиентам, соберём из ваших материалов сайт и оформим его в новом фирменном стиле.', 'If you know what you want to offer customers, we’ll turn your material into a landing page with a new visual identity.'),
      t('Один вариант логотипа, палитра и шрифты','One logo design, colour palette and font selection'),
      t('Адаптивный лендинг до шести разделов','A responsive landing page with up to six sections'),
      t('Форма заявки на почту и публикация на вашем хостинге','Enquiries sent to your inbox and deployment on your hosting')],
    ['shop',['shop','qa'],
      t('Первые заказы','First online orders'),
      t('Подойдёт, если менеджер подтверждает заказ и договаривается об оплате лично. Соберём магазин на готовой платформе и проверим путь от выбора товара до письма менеджеру.', 'For shops where a manager confirms each order and arranges payment directly. We’ll set up a storefront on an existing platform and test the order flow through to the confirmation email.'),
      t('Каталог до десяти товаров и корзина','Up to ten products and a shopping cart'),
      t('Оформление заказа без онлайн-оплаты','Checkout without online payment'),
      t('До пяти проверок в двух браузерах и отчёт','Up to five test scenarios in two browsers and a report')],
    ['sales',['crm','automation','dashboard'],
      t('Учёт продаж','Sales tracking'),
      t('Чтобы менеджеры видели следующий шаг по каждой сделке, настроим вашу CRM и автоматизируем одну повторяющуюся задачу. Для руководителя соберём отчёт по готовой таблице.', 'We’ll configure your CRM so the team knows the next step for each deal, automate one routine task and build a sales report from your spreadsheet.'),
      t('Одна воронка до семи этапов и два напоминания','One pipeline with up to seven stages and two reminders'),
      t('Один сценарий автоматизации из трёх действий','One automated workflow with three actions'),
      t('Панель с фильтром по датам и шестью показателями','A dashboard with a date filter and up to six metrics')],
    ['review',['audit','technical','seo'],
      t('Разбор сайта','Website review'),
      t('Если на сайт заходят, а заявок мало, проверим, где клиент может запутаться. Измерим скорость загрузки и выясним, доступны ли страницы для поиска.', 'If visitors rarely get in touch, we’ll look for obstacles along the enquiry journey, measure page speed and check whether search engines can index your content.'),
      t('Один путь клиента на телефоне и компьютере','One customer journey on mobile and desktop'),
      t('Технический отчёт по трём страницам','Technical report for three pages'),
      t('Поисковые запросы, заголовки и описания для пяти страниц','Target keywords, titles and descriptions for five pages')]
  ]};
  const get = (group,key) => packs[group].find(p=>p[0]===key);
  const match = (group,ids) => packs[group].find(p=>p[1].length===ids.length && p[1].every(id=>ids.includes(id)))?.[2] || '';
  window.rivetPacks = {get,match};
  const root = document.querySelector('#bundles');
  if(!root) return;
  const grid=root.querySelector('.bundle-list');
  function render(group) {
    const mc=group==='mc';
    const items=mc ? window.minecraftRates : window.businessServices;
    const dest=(mc?'builder':'business')+(ru?'':'-en')+'.html';
    grid.innerHTML=packs[group].map(([key,ids,title,desc,...parts])=>{
      const rates=ids.map(id=>items.find(s=>s.id===id));
      const total=currency=>rates.reduce((sum,s)=>sum+s[currency],0);
      const rub=total('rub').toLocaleString('ru-RU')+' ₽', euro=total('eur');
      return `<article>
        <h3>${title}</h3><p>${desc}</p>
        <ul>${parts.map(part=>'<li>'+part+'</li>').join('')}</ul>
        <div class="bundle-end">
          <strong>${t('от '+rub+' <span>или от '+euro+' €</span>','from €'+euro+' <span>or from '+rub+'</span>')}</strong>
          <a data-bundle="${key}" href="${dest}?pack=${key}${mc?'':'#estimate'}" aria-label="${t('Выбрать пакет','Choose package')} — ${title}">${t('Выбрать','Choose')} <span aria-hidden="true">↗</span></a>
        </div></article>`;
    }).join('');
    root.querySelectorAll('button[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(group===b.dataset.tab)));
  }
  root.querySelectorAll('button[data-tab]').forEach(b=>b.onclick=()=>render(b.dataset.tab));
  render(root.dataset.group);
})();
