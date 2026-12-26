// Service IDs only. Prices and deliverables always come from RMPortal.
window.architectPlan = (input, direction) => {
 const text=input.toLowerCase().replace(/ё/g,'е').replace(/[-–—]/g,' ')
 const game=/лаунчер|launcher|спигот|ресурс пак|мини игры|бедварс|skywars|bedwars|minecraft|майнкрафт|маинкрафт|server|сервер|лаунч|launcher|спавн|paper|bedrock|бедрок|spigot|плагин|plugin|ресурспак|выживан|smp|forge|fabric|моды|клан/.test(text)
 const mc=direction==='mc'||(direction==='auto'&&game)
 const group=mc?'mc':'biz'
 const services=mc?{
  packs:/сборк|сервер|выживан|server|survival|smp|собрать|запуск/,
  bedrock:/аддон|addon|add on|бедрок|bedrock/,
  mods:/\bmod(s|pack)?\b|forge|fabric|(?:^|\s)мод(?:ы|а|ов|пак|ами|у|ом)?(?:[\s,.!]|$)/,
  'plugins-custom':/плагин|plugin|клан|экономик|экономи[яю]|скупщ|квест|механик|приват|clan|quest|economy|auction|аукцион|permissions/,
  minigames:/мини ?игр|mini ?game|skywars|bedwars/,
  launchers:/лаунч|launcher/,web:/сайт|магазин|донат|website|\bsite\b|store|shop|лендинг/,
  bots:/чат ?бот|(?:^|\s)бот|\bbots?\b/,forums:/форум|forum/,textures:/текстур|ресурс ?пак|resource ?pack|texture/,
  models:/модел|3d|model|blockbench/,builds:/спавн|хаб|лобби|постро|карт[ауые]|spawn|hub|lobby|builds|\bmap/,
  terrain:/ландшафт|биом|терраформ|terrain|biome|worldgen/,
  video:/ролик|анимац|трейлер|видео|video|trailer|animation/,
  design:/дизайн|лого|айдентик|обложк|design|logo|brand/,
  marketing:/реклам|продвиж|маркетинг|marketing|promot/,
  performance:/оптимиз|(?:^|\s)лаг[иа]|tps|optimiz|lag\b|performance/,
  infra:/хостинг|инфраструктур|прокси|velocity|linux|hosting|proxy/,
  gamedesign:/геймдизайн|баланс|game design|balance/,
  audit:/аудит|защит|безопас|audit|security/,qa:/тест|баг|дюп|test|bugs?|qa\b/,
  support:/поддерж|сопровож|support|maintenance/
 }:{
  shop:/магазин|каталог товар|корзин|shop|store|e ?commerce/,
  landing:/лендинг|одностранич|landing|one page/,
  apps:/приложени|web ?app|saas/,
  web:/сайт|website|\bsite\b|корпоратив|вебсайт/,
  portal:/кабинет|портал|portal|account/,booking:/запис[ьи]|брониров|booking|appointment|reservation/,
  crm:/crm|срм|битрикс|bitrix/,bot:/чат ?бот|(?:^|\s)бот|chat ?bot|\bbot\b/,
  dashboard:/аналитик|дашборд|отчет|analytics|dashboard|report/,
  automation:/автоматиз|automat/,integrations:/интеграц|синхрон|integrat|webhook|\bapi\b/,
  brand:/бренд|логотип|лого|фирмен|айдентик|logo|brand|identity/,
  creative:/баннер|обложк|соцсет|график|banner|social media/,
  slides:/презентац|коммерческ|presentation|slides/,
  ux:/интерфейс|дизайн|ui\b|ux\b|design/,technical:/техническ|technical audit|скорост|performance/,
  audit:/аудит|конверси|юзабилити|audit|conversion|usability/,
  security:/защит|безопас|security|privacy/,qa:/тест|баг|test|bugs?|qa\b/,
  seo:/seo|поисков|продвиж/,support:/поддерж|доработ|support|maintenance/
 }
 const excluded=new Set(),matched=[]
 for(const [id,re] of Object.entries(services)){
  const found=re.exec(text)
  if(!found)continue
  const prefix=text.slice(0,found.index)
  if(/(?:без|не нужен|не нужна|не нужны|не хочу|исключить|without|no|don't need)\s+(?:[а-яa-z]+\s+){0,2}$/.test(prefix)||/^\S*\s+(?:не нуж|не надо)/.test(text.slice(found.index)))excluded.add(id)
  else matched.push(id)
 }
 const has=id=>matched.includes(id)
 const omit=id=>{if(has(id))matched.splice(matched.indexOf(id),1)}
 if(mc){
  if(has('bedrock')&&!/java|paper|кроссплей|crossplay/.test(text)) {omit('packs');omit('plugins-custom')}
  if(has('mods')&&!/paper|плагин|plugin/.test(text))omit('packs')
  if(/на сервере|для (?:моего )?сервера|уже есть сервер|existing server|for (my |a )?server/.test(text)&&!/выживан|сборк|survival/.test(text))omit('packs')
  if(has('packs')&&matched.length>1&&/для сервера|сайт сервера|лаунчер сервера|server website|server launcher|аудит сервера|оптимизаци[яю] сервера/.test(text)&&!/выживан|сборк|survival/.test(text))omit('packs')
  if(has('gamedesign')&&/геймдизайн|game design/.test(text))omit('design')
 }else{
  if(has('shop')||has('landing')||has('apps')||/на сайт|нашего сайта|existing site|существующ|уже есть сайт/.test(text))omit('web')
  if(has('technical')||has('security'))omit('audit')
 }
 if(!matched.length)return null
 const ids=matched.map(id=>group+':'+id)
 const options=(mc?['qa','support','performance','audit','design']:['qa','support','technical','ux','seo'])
   .filter(id=>!excluded.has(id)&&!has(id)).map(id=>group+':'+id)
 const core=ids.length===1?[...ids, ...options.splice(0,1)]:ids
 const plans=[ids.slice(0,Math.max(1,Math.floor(ids.length/2))),core,[...core,...options.slice(0,2)]]
 return {group,ids,plans:plans.filter((p,i)=>!i||p.length!==plans[i-1].length),version:text.match(/\b1\.\d{1,2}(?:\.\d{1,2})?\b/)?.[0],loader:text.match(/fabric|neoforge|forge/i)?.[0]}
}
