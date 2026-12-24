(() => {
  const t = (a,b) => document.documentElement.lang === 'ru' ? a : b;
  // Same independent RUB and EUR rates as the service sheets. Days are indicative only.
  const scope = {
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
    ['packs',t('Сборка сервера','Server setup'),5490,85,5,5],
    ['plugins-custom',t('Java-плагины','Java Plugin Development'),1990,30,2,2],
    ['mods',t('Моды для Minecraft','Minecraft Mods'),3490,55,3,4],
    ['launchers',t('Лаунчер','Launcher'),7900,120,6,6],
    ['design',t('Дизайн','Design'),990,15,1,1],
    ['video',t('Видео и анимация','Video & animation'),2490,39,2,0],
    ['web',t('Сайт','Website'),5900,90,5,3],
    ['forums',t('Форум','Forum'),3900,60,4,7],
    ['bots',t('Discord-бот','Discord bot'),2990,45,3,11],
    ['performance',t('Оптимизация','Performance'),2490,39,2,10],
    ['audit',t('Аудит защиты','Security review'),2490,39,2,8],
    ['qa',t('Тестирование','Testing & QA'),1490,25,2,9]
  ].map(([id,name,rub,eur,days,art])=>({id,name,rub,eur,days,art,scope:scope[id]}));
})();
