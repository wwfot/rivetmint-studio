window.businessServices = [
  {
    id: 'brand', group: 'design', rub: 6900, eur: 105,
    ru: {
      name: 'Фирменный стиль',
      intro: 'Подберём цвета и шрифты, нарисуем логотип. Если у компании уже есть знак, можем сохранить его и обновить остальное оформление.',
      jobs: ['Логотип и знак', 'Палитра и шрифты', 'Визитки и бланки', 'Упаковка и этикетки', 'Правила оформления'],
      base: 'Одна концепция логотипа. Передадим цветную и одноцветную версии в SVG и PNG, палитру и список шрифтов.',
      extra: 'Разработка названия, макеты для печати и подробное руководство по фирменному стилю.'
    },
    en: {
      name: 'Brand identity',
      intro: 'We’ll create a logo and choose colors and typefaces. If you already have a logo, we can keep it and refresh the rest of your visual identity.',
      jobs: ['Logo and symbol', 'Colors and typography', 'Business cards and stationery', 'Packaging and labels', 'Brand guidelines'],
      base: 'One logo concept with full-color and single-color versions in SVG and PNG, a palette and a selection of typefaces.',
      extra: 'Brand naming, print layouts and a full brand manual.'
    }
  },
  {
    id: 'ux', group: 'design', rub: 4900, eur: 75,
    ru: {
      name: 'Интерфейсы сайтов и приложений',
      intro: 'Продумываем, что человек увидит на каждом экране, куда нажмёт и как исправит ошибку. До начала разработки вы сможете пройти весь сценарий в прототипе.',
      jobs: ['Схемы переходов', 'Прототипы в Figma', 'Мобильные экраны', 'Формы и сообщения об ошибках', 'Наборы элементов интерфейса'],
      base: 'Один сценарий на одном типе устройства, до трёх экранов. Передадим интерактивный прототип и исходный файл Figma.',
      extra: 'Версия для другого размера экрана, интервью с клиентами и программирование.'
    },
    en: {
      name: 'Website and app interfaces',
      intro: 'We’ll lay out each screen, connect the steps and show users how to fix mistakes. You can try the whole flow before development starts.',
      jobs: ['User flows', 'Figma prototypes', 'Mobile screens', 'Forms and error messages', 'Component libraries'],
      base: 'One flow of up to three screens for one device size. You’ll get a clickable prototype and an editable Figma file.',
      extra: 'Additional screen sizes, customer interviews and development.'
    }
  },
  {
    id: 'creative', group: 'design', rub: 1490, eur: 25,
    ru: {
      name: 'Графика для рекламы и соцсетей',
      intro: 'Оформим объявления, публикации и карточки товаров. Подгоним композицию под требования площадки, чтобы текст читался и на маленьком экране.',
      jobs: ['Рекламные баннеры', 'Обложки сообществ', 'Карточки товаров', 'Шаблоны публикаций', 'Иллюстрации для рассылок'],
      base: 'Один статичный макет в трёх размерах по вашему тексту и фотографиям. Передадим файлы PNG или JPG.',
      extra: 'Дополнительные варианты оформления, фотосъёмка, анимация и размещение рекламы.'
    },
    en: {
      name: 'Ad and social media graphics',
      intro: 'We’ll arrange your product photos and copy to fit each placement and keep the text readable on small screens.',
      jobs: ['Ad banners', 'Social media covers', 'Product listing images', 'Post templates', 'Email graphics'],
      base: 'One static layout in three sizes using your copy and photos, delivered as PNG or JPG files.',
      extra: 'Additional concepts, photography, animation and ad placement.'
    }
  },
  {
    id: 'slides', group: 'design', rub: 3490, eur: 55,
    ru: {
      name: 'Презентации и коммерческие предложения',
      intro: 'Разберём ваши материалы и расставим акценты под аудиторию. Цифры сведём в таблицы или диаграммы, а условия сделки вынесем на отдельный слайд, если он нужен.',
      jobs: ['Коммерческие предложения', 'Презентации для инвесторов', 'Каталоги услуг', 'Отчёты и диаграммы'],
      base: 'До восьми слайдов по готовым материалам. У вас останутся редактируемый файл PowerPoint и PDF для отправки.',
      extra: 'Интервью с командой, исследование рынка и сложная инфографика.'
    },
    en: {
      name: 'Presentations and proposals',
      intro: 'We’ll organize your material around the questions your audience needs answered. We can turn figures into charts and give commercial terms their own slide.',
      jobs: ['Sales proposals', 'Investor presentations', 'Service catalogs', 'Reports and charts'],
      base: 'Up to eight slides based on your materials, delivered as an editable PowerPoint file and a PDF for sharing.',
      extra: 'Team interviews, market research and complex infographics.'
    }
  },
  {
    id: 'landing', group: 'web', rub: 7900, eur: 120,
    ru: {
      name: 'Одностраничные сайты',
      intro: 'Если нужно представить один продукт, услугу или событие, всё можно собрать на одной странице. Посетитель узнает условия и отправит заявку, а вы получите её по почте.',
      jobs: ['Страницы продуктов', 'Описание услуг', 'Регистрация на события', 'Заявки на консультацию'],
      base: 'Лендинг из ваших материалов, до шести разделов. Адаптируем его под телефон и компьютер, подключим одну форму с отправкой на почту и опубликуем на вашем хостинге.',
      extra: 'Написание текстов, калькулятор, передача заявок в CRM и плата за хостинг.'
    },
    en: {
      name: 'Landing pages',
      intro: 'A single page can explain a product, service or event. Visitors can review the terms and send an inquiry straight to your inbox.',
      jobs: ['Product launches', 'Service pages', 'Event registration', 'Consultation requests'],
      base: 'A responsive page with up to six sections using your content, one form that emails submissions to you and deployment to your hosting account.',
      extra: 'Copywriting, a calculator, CRM integration and hosting fees.'
    }
  },
  {
    id: 'web', group: 'web', rub: 18900, eur: 290,
    ru: {
      name: 'Сайты компаний',
      intro: 'Соберём информацию о компании, услугах и проектах в отдельных разделах. Сотрудники смогут менять цены, публиковать новости и обновлять контакты через панель управления.',
      jobs: ['Каталог услуг', 'Портфолио компании', 'Карта филиалов', 'Вакансии', 'Редактор публикаций'],
      base: 'До пяти страниц на двух шаблонах. Подключим систему управления сайтом и одну форму связи, подготовим инструкцию для редактора.',
      extra: 'Перенос архива, версии на других языках, лицензии и хостинг.'
    },
    en: {
      name: 'Company websites',
      intro: 'We’ll organize your company information, services and projects into sections. Your staff can update prices, publish news and change contact details in an admin panel.',
      jobs: ['Service catalogs', 'Project portfolios', 'Location maps', 'Careers pages', 'Publishing tools'],
      base: 'Up to five pages based on two templates, a content management system, one contact form and a guide for your editor.',
      extra: 'Archive migration, additional languages, licenses and hosting.'
    }
  },
  {
    id: 'shop', group: 'web', rub: 27900, eur: 425,
    ru: {
      name: 'Интернет-магазины',
      intro: 'Покупатель сможет выбрать товары, собрать корзину и оформить заказ. Менеджер получит письмо с составом заказа, суммой и контактами покупателя.',
      jobs: ['Каталог и фильтры', 'Варианты товаров', 'Корзина и промокоды', 'Оплата и доставка', 'Учёт остатков'],
      base: 'Магазин на готовой платформе. Добавим до десяти товаров, настроим корзину, оформление заказа без онлайн-оплаты и письмо менеджеру.',
      extra: 'Приём онлайн-платежей, подключение служб доставки, обмен данными со складом и тариф платформы.'
    },
    en: {
      name: 'Online stores',
      intro: 'Customers can browse products, fill their cart and place an order. Your team receives an email with the items, total and customer details.',
      jobs: ['Catalog and filters', 'Product variants', 'Cart and coupons', 'Payments and shipping', 'Inventory sync'],
      base: 'A storefront on an existing platform with up to ten products, a cart, checkout without online payment and an order email to your team.',
      extra: 'Online payments, shipping integrations, inventory sync and platform fees.'
    }
  },
  {
    id: 'apps', group: 'web', rub: 26900, eur: 410,
    ru: {
      name: 'Веб-приложения',
      intro: 'Сделаем рабочий инструмент для команды, которым можно пользоваться в браузере. Сотрудники смогут добавлять записи, проверять данные и менять статус работы.',
      jobs: ['Учёт заявок', 'Расчёт смет', 'Планирование смен', 'Согласование документов', 'Внутренние порталы'],
      base: 'Один рабочий процесс для одной роли. Настроим вход, список записей, карточку каждой записи и базу данных. Установим приложение на ваш сервер.',
      extra: 'Дополнительные роли, сложные расчёты, перенос данных и расходы на инфраструктуру.'
    },
    en: {
      name: 'Web applications',
      intro: 'We’ll build a tool that fits the way your team works. Staff can create records, check entries and update their status in a browser.',
      jobs: ['Request tracking', 'Cost estimates', 'Shift planning', 'Document approvals', 'Internal portals'],
      base: 'One workflow for one user role, sign-in, a list and detail view for records, a database and deployment to your server.',
      extra: 'Additional roles, complex calculations, data migration and infrastructure costs.'
    }
  },
  {
    id: 'portal', group: 'web', rub: 15900, eur: 245,
    ru: {
      name: 'Личные кабинеты',
      intro: 'Клиенты смогут сами посмотреть свои заказы и проверить их статус. Согласуем, какие ещё данные и документы им нужны и где они сейчас хранятся.',
      jobs: ['Профиль клиента', 'Статусы заказов', 'История платежей', 'Обмен документами', 'Обращения в поддержку'],
      base: 'Профиль и список заказов клиента. Используем вашу систему входа и готовое подключение к данным через API.',
      extra: 'Разработка системы входа или API, обмен файлами и дополнительные разделы.'
    },
    en: {
      name: 'Customer portals',
      intro: 'Customers can look up their orders and check current status. We’ll agree on which other records and documents they need to see and where to source them.',
      jobs: ['Customer profiles', 'Order tracking', 'Payment history', 'Document sharing', 'Support requests'],
      base: 'A profile and a personal order list using your existing sign-in system and API.',
      extra: 'Building a sign-in system or API, file sharing and additional sections.'
    }
  },
  {
    id: 'crm', group: 'tools', rub: 8900, eur: 135,
    ru: {
      name: 'Настройка CRM',
      intro: 'Настроим учёт клиентов и сделок в вашей CRM. Менеджер увидит, кому нужно ответить и когда связаться повторно, а руководитель сможет следить за ходом продаж.',
      jobs: ['Этапы продаж', 'Карточки клиентов', 'Распределение заявок', 'Контроль сроков', 'Импорт контактов'],
      base: 'Одна воронка продаж в вашей CRM, до семи этапов и пяти полей. Настроим два напоминания и подготовим инструкцию для менеджера.',
      extra: 'Перенос клиентской базы, телефония, дополнительные воронки и лицензии.'
    },
    en: {
      name: 'CRM setup',
      intro: 'We’ll set up your CRM so sales reps can see who needs a reply and when to follow up. Managers can track the progress of each deal.',
      jobs: ['Sales stages', 'Customer records', 'Lead routing', 'Deadline tracking', 'Contact imports'],
      base: 'One pipeline in your CRM with up to seven stages and five fields, two reminders and a guide for your sales team.',
      extra: 'Data migration, phone integration, additional pipelines and licenses.'
    }
  },
  {
    id: 'dashboard', group: 'tools', rub: 10900, eur: 165,
    ru: {
      name: 'Отчёты и аналитика',
      intro: 'Договоримся, как считать показатели, и соберём их на одном экране. Вы сможете выбрать период, сравнить результаты и сверить суммы с исходными данными.',
      jobs: ['Продажи и прибыльность', 'Конверсия по этапам', 'Загрузка команды', 'Сравнение филиалов', 'Результаты рекламы'],
      base: 'Одна панель по готовой таблице, до шести показателей и фильтр по датам. Проверим, что итоги совпадают с таблицей.',
      extra: 'Подготовка данных, подключение нескольких источников, автоматическое обновление и лицензии на сервис аналитики.'
    },
    en: {
      name: 'Reports and analytics',
      intro: 'We’ll agree on how to calculate each metric and put the results on one screen. You can select dates, compare periods and check totals against your source data.',
      jobs: ['Sales and margins', 'Conversion by stage', 'Team workload', 'Branch comparisons', 'Ad performance'],
      base: 'One dashboard built from a prepared spreadsheet, up to six metrics, a date filter and a check against the spreadsheet totals.',
      extra: 'Data cleanup, multiple sources, automatic updates and analytics software licenses.'
    }
  },
  {
    id: 'booking', group: 'tools', rub: 5900, eur: 90,
    ru: {
      name: 'Онлайн-запись',
      intro: 'Посетитель сайта увидит свободное время и запишется на услугу. Визит появится в расписании специалиста, а клиент получит подтверждение по почте.',
      jobs: ['Расписание приёма', 'Бронирование помещений', 'Перенос визитов', 'Напоминания', 'Предоплата'],
      base: 'Настроим готовый сервис для одного специалиста и пяти услуг. Встроим форму записи на сайт и подключим подтверждение по почте.',
      extra: 'Несколько филиалов, предоплата, платные уведомления и подписка на сервис.'
    },
    en: {
      name: 'Online booking',
      intro: 'Visitors can see available times and book a service on your website. The appointment goes on the provider’s calendar and the customer gets a confirmation email.',
      jobs: ['Appointment calendars', 'Room reservations', 'Rescheduling', 'Reminders', 'Deposits'],
      base: 'Setup on an existing booking platform for one provider and five services, a booking form on your site and email confirmation.',
      extra: 'Multiple locations, deposits, paid notifications and the booking subscription.'
    }
  },
  {
    id: 'bot', group: 'tools', rub: 5900, eur: 90,
    ru: {
      name: 'Чат-боты',
      intro: 'Бот задаст клиенту нужные вопросы и передаст ответы сотруднику в одном сообщении. Вместе определим, какие вопросы можно пропустить и когда подключать человека.',
      jobs: ['Приём заказов', 'Подбор товаров', 'Ответы на вопросы', 'Запись на встречи', 'Уведомления о статусе'],
      base: 'Один Telegram-бот с меню и анкетой до пяти вопросов. Заполненные заявки поступают в рабочий чат.',
      extra: 'Другие мессенджеры, подключение CRM, ответы с помощью ИИ и хостинг.'
    },
    en: {
      name: 'Chatbots',
      intro: 'A bot can collect the details your team needs and send them in one message. We’ll agree on which questions are optional and when a person should step in.',
      jobs: ['Order intake', 'Product selection', 'FAQ replies', 'Appointment requests', 'Status updates'],
      base: 'One Telegram bot with a menu and up to five questions. Completed requests go to a team chat.',
      extra: 'Other messaging platforms, CRM integration, AI-generated replies and hosting.'
    }
  },
  {
    id: 'automation', group: 'tools', rub: 7900, eur: 120,
    ru: {
      name: 'Автоматизация работы',
      intro: 'Выберем задачу, которую сотрудники регулярно повторяют. Определим, когда её запускать, какие шаги поручить системе и в какой момент позвать сотрудника.',
      jobs: ['Счета по шаблону', 'Согласование заявок', 'Сводки по расписанию', 'Напоминания об оплате', 'Проверка заполнения форм'],
      base: 'Один процесс в вашей системе. Настроим одно условие запуска, три действия и уведомление об ошибке.',
      extra: 'Дополнительные условия и ветвления, подключение новых систем и плата за сервис автоматизации.'
    },
    en: {
      name: 'Workflow automation',
      intro: 'We’ll pick a recurring task with your team, set rules for when it should run and decide when to alert someone about a problem.',
      jobs: ['Invoice generation', 'Request approvals', 'Scheduled summaries', 'Payment reminders', 'Form validation'],
      base: 'One workflow in your existing system with one trigger, three actions and an error notification.',
      extra: 'Additional conditions and branches, connections to new systems and automation platform fees.'
    }
  },
  {
    id: 'integrations', group: 'tools', rub: 10900, eur: 165,
    ru: {
      name: 'Связь между сервисами',
      intro: 'Если сотрудники переносят данные вручную, свяжем системы через API. Согласуем, какие поля передавать и как обработать повторную отправку одной записи.',
      jobs: ['Заявки с сайта в CRM', 'Обмен данными с 1С', 'Статусы доставки', 'Обновление остатков', 'Уведомления об оплате'],
      base: 'Подключим два готовых API. Настроим передачу одного вида данных в одну сторону, запись ошибок в журнал и проверим, не появляются ли дубли.',
      extra: 'Обмен в обе стороны, доработка API, перенос старых записей и платные модули.'
    },
    en: {
      name: 'Service integrations',
      intro: 'We’ll connect your systems through their APIs so staff can stop copying data by hand. Together we’ll decide which fields to send and how to handle repeated requests.',
      jobs: ['Website leads to CRM', 'Accounting system sync', 'Shipping status', 'Stock updates', 'Payment notifications'],
      base: 'One type of record sent in one direction between two existing APIs. We’ll log errors and check for duplicate records.',
      extra: 'Two-way sync, API changes, historical data imports and paid connectors.'
    }
  },
  {
    id: 'audit', group: 'audit', rub: 3900, eur: 60,
    ru: {
      name: 'Удобство сайта и конверсия',
      intro: 'Проверим, что может помешать посетителю оставить заявку или завершить покупку. Покажем проблемные места на экране и объясним, какие изменения стоит внести первыми.',
      jobs: ['Понятность предложения', 'Навигация и поиск', 'Мобильные формы', 'Оформление заказа', 'Этапы подачи заявки'],
      base: 'Один сценарий на телефоне и компьютере. Подготовим снимки экранов с комментариями и список правок в порядке важности.',
      extra: 'Интервью с клиентами, разбор статистики, новые макеты и внесение правок.'
    },
    en: {
      name: 'Usability and conversion review',
      intro: 'We’ll check what could stop a visitor from sending an inquiry or completing a purchase. You’ll see the problem areas on screen and get a clear order for fixing them.',
      jobs: ['Clarity of the offer', 'Navigation and search', 'Mobile forms', 'Checkout', 'Inquiry forms and follow-up steps'],
      base: 'One customer journey on mobile and desktop, annotated screenshots and a prioritized list of fixes.',
      extra: 'Customer interviews, analytics review, new layouts and implementation.'
    }
  },
  {
    id: 'technical', group: 'audit', rub: 4900, eur: 75,
    ru: {
      name: 'Технический аудит сайта',
      intro: 'Найдём, из-за чего сайт долго загружается или медленно реагирует на нажатия. Разработчик получит список проблем с результатами замеров.',
      jobs: ['Время загрузки', 'Смещение элементов страницы', 'Размер изображений', 'Кэширование', 'Ошибки в браузере'],
      base: 'Проверим три страницы в мобильном и настольном режимах. Передадим отчёт с замерами и рекомендациями разработчику.',
      extra: 'Правки в коде, диагностика сервера и повторные замеры.'
    },
    en: {
      name: 'Website performance review',
      intro: 'We’ll investigate slow page loads and delays after clicks or taps. Your developer gets a list of problems with the measurements behind each finding.',
      jobs: ['Page load times', 'Layout shifts', 'Image size', 'Caching', 'Browser errors'],
      base: 'Measurements for three pages in mobile and desktop modes, a report and recommendations for your developer.',
      extra: 'Code changes, server diagnostics and repeat measurements.'
    }
  },
  {
    id: 'security', group: 'audit', rub: 8900, eur: 135,
    ru: {
      name: 'Права доступа и защита данных',
      intro: 'По согласованному списку посмотрим, кто имеет доступ к данным и как настроено резервное копирование. Проверяем только ваши системы в режиме чтения, без имитации атак.',
      jobs: ['Права сотрудников', 'Гостевой доступ', 'Двухфакторный вход', 'Резервные копии', 'Журнал изменений'],
      base: 'Один сервис, до пяти ролей и расписание резервного копирования. Подготовим отчёт с планом действий и отметим, что требует внимания в первую очередь.',
      extra: 'Изменение настроек и проверка восстановления данных в отдельной тестовой среде.'
    },
    en: {
      name: 'Access and data security review',
      intro: 'We’ll use an agreed checklist to review who can access your data and how backups are configured. We use read-only access to systems you own and do not simulate attacks.',
      jobs: ['Staff permissions', 'Guest access', 'Two-factor sign-in', 'Backups', 'Change logs'],
      base: 'One service, up to five user roles and the backup schedule. You’ll receive a report with a prioritized action plan.',
      extra: 'Configuration changes and a recovery test in a separate environment.'
    }
  },
  {
    id: 'qa', group: 'audit', rub: 3490, eur: 55,
    ru: {
      name: 'Тестирование сайтов и приложений',
      intro: 'Перед запуском пройдём основные действия пользователя. Если что-то пойдёт не так, опишем условия, шаги для повторения ошибки и ожидаемый результат.',
      jobs: ['Отправка форм', 'Регистрация и вход', 'Оформление заказа', 'Отображение на разных экранах', 'Проверка исправлений'],
      base: 'До пяти сценариев в двух согласованных браузерах. Сведём результаты в таблицу и отдельно опишем каждую ошибку.',
      extra: 'Исправление ошибок, повторная проверка и автоматизация тестов.'
    },
    en: {
      name: 'Website and app testing',
      intro: 'We’ll test key tasks before launch. For each issue, we’ll describe the conditions, how to reproduce it and what should have happened.',
      jobs: ['Form submissions', 'Sign-up and login', 'Checkout', 'Screen sizes and layouts', 'Fix verification'],
      base: 'Up to five scenarios in two agreed browsers, a results table and a separate report for each issue.',
      extra: 'Bug fixes, retesting and test automation.'
    }
  },
  {
    id: 'seo', group: 'growth', rub: 6500, eur: 100,
    ru: {
      name: 'Поисковая оптимизация',
      intro: 'Разберём, как покупатели ищут ваши товары и услуги. Определим, на какую страницу вести человека по каждому запросу и что может мешать поисковым системам найти эту страницу.',
      jobs: ['Подбор и группировка запросов', 'Заголовки и описания', 'Карта сайта', 'Внутренние ссылки', 'Разметка товаров'],
      base: 'Для пяти страниц подберём запросы, подготовим заголовки и описания. Проверим карту сайта и правила индексации.',
      extra: 'Написание статей, изменение кода сайта и регулярная проверка позиций в поиске.'
    },
    en: {
      name: 'Search engine optimization',
      intro: 'We’ll match pages to the terms your customers search for, then refine titles and descriptions. We’ll check whether search engines can find and index those pages.',
      jobs: ['Keyword research and grouping', 'Titles and descriptions', 'Sitemaps', 'Internal links', 'Product markup'],
      base: 'Keyword mapping, page titles and descriptions for five pages, plus a review of your sitemap and indexing rules.',
      extra: 'Article writing, code changes and ongoing ranking reports.'
    }
  },
  {
    id: 'support', group: 'growth', rub: 2490, eur: 39,
    ru: {
      name: 'Поддержка и доработки',
      intro: 'Поможем с изменениями на действующем сайте. Сначала согласуем, что нужно поправить, а после публикации проверим результат и сообщим, что изменилось.',
      jobs: ['Обновление материалов', 'Правки вёрстки', 'Обновление системы управления сайтом', 'Исправление ошибок в формах', 'Новые разделы'],
      base: 'Одна задача, на которую потребуется до двух часов работы специалиста. Проверим страницу после изменений и пришлём краткий отчёт.',
      extra: 'Дополнительные часы, срочные работы и постоянное дежурство.'
    },
    en: {
      name: 'Website support and updates',
      intro: 'We can make changes to an existing website. We’ll agree on the task first, check the affected page after publishing and send a summary.',
      jobs: ['Content updates', 'Layout fixes', 'CMS upgrades', 'Form fixes', 'New sections'],
      base: 'One task taking up to two hours, a check of the affected page and a short report on the changes.',
      extra: 'Additional hours, urgent work and ongoing on-call coverage.'
    }
  }
];

;(()=>{
 const bizDays={brand:5,ux:4,creative:1,slides:3,landing:5,web:10,shop:13,apps:14,portal:8,crm:4,dashboard:5,booking:3,bot:4,automation:4,integrations:6,audit:3,technical:3,security:4,qa:2,seo:4,support:1}
 for(const service of window.businessServices)service.days=bizDays[service.id]
})()
