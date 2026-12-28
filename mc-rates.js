(() => {
  const t = (a,b) => document.documentElement.lang === 'ru' ? a : b;
  // Same independent RUB and EUR rates as the service sheets. Days are indicative only.
  const scope = {
    support:t("Одно плановое обновление ядра на тестовой копии сервера", "One scheduled server software update on a staging copy"),
    marketing:t("Контент-план на неделю с темами пяти публикаций", "One week of content planning with five post topics"),
    gamedesign:t("Документ с правилами одного режима и схемой игрового цикла", "One mode specification and gameplay loop diagram"),
    terrain:t("Рельеф одного острова до 128×128 блоков без построек", "Terrain for one island up to 128×128 blocks without buildings"),
    builds:t("Оформление площадки спавна до 24×24 блоков", "A spawn area up to 24×24 blocks"),
    models:t("Одна статичная модель предмета с текстурой и исходником Blockbench", "One static item with texture and Blockbench source"),
    textures:t("Три иконки предметов 16×16 в одном ресурспаке", "Three 16×16 item icons in one resource pack"),
    infra:t("Резервное копирование одного мира с тестовым восстановлением", "Back up one world and run a test restore"),
    minigames:t("Дуэль 1×1 на вашей арене с подсчётом побед", "A 1v1 duel on your arena with a win counter"),
    bedrock:t("Один предмет с текстурой и рецептом крафта", "One item with a texture and crafting recipe"),
    "video":t("Монтаж ролика до 15 секунд из ваших записей","An edit of up to 15 seconds using your footage"),
    "design":t("Иконка сервера в двух размерах","One server icon in two sizes"),
    "plugins-custom":t("Одно задание с одной целью на сервере Paper","One single-objective quest on one Paper server"),
    "web":t("Одна страница до пяти разделов для компьютеров и телефонов","One mobile-friendly page with up to five sections"),
    "mods":t("Одно серверное правило с одним условием для Fabric или NeoForge","One server rule with one condition for Fabric or NeoForge"),
    "packs":t("Один сервер выживания на Paper","One Paper survival server"),
    "launchers":t("Настройка одного профиля в готовом лаунчере для Windows","One Windows profile in an existing launcher"),
    "forums":t("Настройка одного форума на выбранной платформе","One forum on the agreed platform"),
    "audit":t("Проверка трёх ролей на одном сервере","A review of three roles on one server"),
    "qa":t("Один игровой сценарий на одной версии сборки","One gameplay scenario on one build version"),
    "performance":t("Разбор одного эпизода замедления сервера","Analysis of one server slowdown"),
    "bots":t("Одна форма заявки в Discord с решением модератора","One Discord application form with moderator review")
  };
  window.minecraftRates = [
    ["support",t("Обновление ядра сервера","Server software update"),2490, 39, 1, 11],
    ["marketing",t("Продвижение", "Marketing"),1490, 25, 2, 0],
    ["gamedesign",t("Геймдизайн", "Game Design"),1990, 30, 2, 2],
    ["terrain",t("Ландшафт и миры", "Terraforming"),3990, 65, 4, 5],
    ["builds",t("Карты и постройки", "Maps & Builds"),2990, 49, 3, 5],
    ["models",t("3D-модели", "3D Models"),1990, 30, 2, 4],
    ["textures",t("Ресурспаки", "Resource Packs"),1490, 25, 2, 1],
    ["infra",t("Резервная копия мира","World backup & restore"),1490, 24, 3, 10],
    ["minigames",t("Мини-игры", "Minigames"),5990, 95, 5, 2],
    ["bedrock",t("Аддоны для Bedrock", "Bedrock Add-Ons"),2490, 39, 3, 4],
    ['packs',t('Сборка сервера','Server setup'),5490,85,5,5],
    ['plugins-custom',t('Java-плагины','Java Plugin Development'),1990,30,2,2],
    ['mods',t('Моды для Minecraft','Minecraft Mods'),3490,55,3,4],
    ['launchers',t("Настройка лаунчера","Launcher setup"),1990,32,6,6],
    ['design',t('Дизайн','Design'),990,15,1,1],
    ['video',t('Видео и анимация','Video & animation'),2490,39,2,0],
    ['web',t('Сайт','Website'),5900,90,5,3],
    ['forums',t('Форум','Forum'),3900,60,4,7],
    ['bots',t('Discord и Telegram','Discord and Telegram'),2990,45,3,11],
    ['performance',t('Оптимизация','Performance'),2490,39,2,10],
    ['audit',t("Проверка прав игроков","Player permissions review"),1490,24,2,8],
    ['qa',t('Тестирование','Testing & QA'),1490,25,2,9]
  ].map(([id,name,rub,eur,days,art])=>({id,name,rub,eur,days,art,scope:scope[id]}));
  const order=["plugins-custom", "mods", "bedrock", "minigames", "packs", "infra", "design", "textures", "models", "builds", "terrain", "video", "web", "forums", "launchers", "bots", "audit", "qa", "performance", "gamedesign", "marketing", "support"];
  window.minecraftRates.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
})();
