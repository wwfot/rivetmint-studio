(() => {
  const language = document.documentElement.lang;
  const ru = language === 'ru';
  const t = (a,b) => ru?a:b;
  const one = q => document.querySelector(q);
  const items = window.businessServices;
  const groups = [
    ['web',t('Сайты и приложения','Websites & apps'),'M3 5h18v14H3z M3 9h18M6 7h.2M9 7h.2M7 14l2 2 4-4M16 13h2M16 16h2'],
    ['design',t('Дизайн и бренд','Design & brand'),'M13 3h7v7L9 21H3v-6ZM13 3l7 7M3 15l6 6M16 6 6 16'],
    ['tools',t('Автоматизация','Automation'),'M3 3h7v7H3z M14 14h7v7h-7z M14 6h4v4M10 18H6v-4M8 16l2 2-2 2M16 8l2 2 2-2'],
    ['audit',t('Аудит и QA','Audits & QA'),'M12 2l9 4v6q0 6-9 10Q3 18 3 12V6z M8 12l3 3 5-6'],
    ['growth',t('SEO и поддержка','SEO & support'),'M3 20h18M5 16v-3m6 3V9m6 7v-5M4 10l5-5 4 2 6-5M15 2h4v4']
  ];
  const svg=d=>'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
  const prices = ({rub,eur}) => {
    const r = rub.toLocaleString('ru-RU')+' ₽', e = eur.toLocaleString('en-US');
    return ru ? ['от '+r,'от '+e+' €'] : ['from €'+e,'from '+r];
  };
  const displayPrice = value => {
    const [main,alt] = prices(value);
    return '<strong>'+main+'</strong><small>'+t('или ','or ')+alt+'</small>';
  };
  const search = one('#biz-search');
  const normal = s => s.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]/g,'');
  const aliases = {landing:'лендинг лендинги', web:'корпоративный сайт', integrations:'интеграции', slides:'КП', security:'безопасность', ux:'UX UI', seo:'SEO', qa:'QA', shop:'магазин интернет-магазин'};
  const terms = new Map(items.map(item=>[item.id,normal([item.id,aliases[item.id],item.group==="design"?"дизайн design":"",item.group==="audit"?"аудит audit":"",item.ru.name,item.en.name,...item.ru.jobs,...item.en.jobs,item[language].intro,item[language].base].join(' '))]));
  const picked = new Set();
  const key = 'rivetmint.business.selection';
  try {
    const saved=JSON.parse(sessionStorage.getItem(key)||'[]');
    for (const id of saved) if(items.some(item=>item.id===id))picked.add(id);
  } catch {}
  const packageName=()=>window.rivetPacks.match('biz',[...picked]);
  function selectPack(slug){
    const pack=window.rivetPacks.get('biz',slug);
    if(!pack)return;
    picked.clear();
    pack[1].forEach(id=>picked.add(id));
  }
  function setServices(ids){
    const valid=items.filter(s=>ids.includes(s.id));
    if(!valid.length)return;
    picked.clear();
    valid.forEach(s=>picked.add(s.id));
  }
  const url = new URL(location.href);
  if(url.searchParams.has('service')){
    setServices(url.searchParams.get('service').split(','));
    url.searchParams.delete('service');
    if(/^https?:$/.test(location.protocol))history.replaceState(null,'',url);
  }
  if(url.searchParams.has('pack')){
    selectPack(url.searchParams.get('pack'));
    url.searchParams.delete('pack');
    if(/^https?:$/.test(location.protocol))history.replaceState(null,'',url);
  }
  const chosen=()=>items.filter(item=>picked.has(item.id));
  const priceSum=()=>chosen().reduce((s,i)=>({rub:s.rub+i.rub,eur:s.eur+i.eur}),{rub:0,eur:0});
  one('#b-groups').innerHTML=groups.map(([id,name,icon])=>`<button data-cat="${id}">${svg(icon)}${name}</button>`).join('');
  one('#b-options').innerHTML=groups.map(([id,name])=>'<fieldset><legend>'+name+'</legend>'+items.filter(i=>i.group===id).map(i=>`<label><input type="checkbox" value="${i.id}"><span>${i[language].name}</span><b>${prices(i)[0]}</b></label>`).join('')+'</fieldset>').join('');
  const panel = one('#b-catalog');
  panel.innerHTML=items.map(item=>{
    const d=item[language];
    return `<article id="service-${item.id}"><details>
      <summary><span class="b-chevron">${svg('M6 9l6 6 6-6')}</span><span class="b-name"><b>${d.name}</b><span>${d.intro}</span></span><span class="b-price">${displayPrice(item)}</span></summary>
      <div class="b-desc"><div><h4>${t('Что можно заказать','What you can order')}</h4><ul>${d.jobs.map(job=>'<li>'+job+'</li>').join('')}</ul></div>
      <div><h4>${t('Что входит в стартовую цену','Included in the base rate')}</h4><p>${d.base}</p><h4>${t('Что считаем отдельно','Quoted separately')}</h4><p>${d.extra}</p></div></div></details>
      <button data-add="${item.id}"></button></article>`;
  }).join('');
  function filter(group){
    const words=search.value.trim().split(/\s+/).map(normal).filter(Boolean);
    let count=0;
    for(const i of items){
      const on=(!group||group===i.group)&&words.every(w=>terms.get(i.id).includes(w));
      one('#service-'+i.id).hidden=!on;
      if(on)count++;
    }
    one('#b-empty').hidden=!!count;
    one('#b-heading').textContent=(group?groups.find(g=>g[0]===group)[1]:words.length?t('Результаты','Results'):t('Все услуги','All services'))+' · '+count;
    one('#b-all').hidden=!group&&!words.length;
    document.querySelectorAll('[data-cat]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.cat===group)));
  }
  function changeCategory(value){
    search.value='';
    filter(value);
  }
  one('#b-all').onclick=()=>changeCategory('');
  search.oninput=()=>filter('');
  const result=one('#b-result'),draft=one('#b-text');
  function update(){
    try {sessionStorage.setItem(key,JSON.stringify([...picked]));} catch {}
    one('#b-error').textContent='';
    for(const i of items){
      const on=picked.has(i.id);
      const label=on?t('Убрать из сметы','Remove from estimate'):t('Добавить в смету','Add to estimate');
      const btn=one('[data-add="'+i.id+'"]');
      btn.title=label;
      btn.setAttribute('aria-label',label+' — '+i[language].name);
      btn.setAttribute('aria-pressed',String(on));
      btn.innerHTML=svg(on?'M5 12l5 5 9-10':'M5 12h14M12 5v14');
      one('#b-options input[value="'+i.id+'"]').checked=on;
    }
    one('#b-package').hidden=!packageName();
    one('#b-package').textContent=packageName();
    one('#b-lines').innerHTML=chosen().map(i=>`<div><span>${i[language].name}</span><b>${prices(i)[0]}</b><button aria-label="${t('Убрать','Remove')} ${i[language].name}" data-remove="${i.id}">×</button></div>`).join('');
    one('#b-total').innerHTML=picked.size?displayPrice(priceSum()):t('Выберите услуги или опишите задачу','Choose services or describe your goals');
    one('.b-sum').hidden=!picked.size;
    one('.b-sum span').textContent=t('В смете','Selected')+' · '+picked.size+'　'+prices(priceSum()).join(' / ');
  }
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-cat],[data-add],[data-remove],[data-bundle]');
    if(!btn)return;
    const {cat,add,remove,bundle}=btn.dataset;
    if(cat){changeCategory(cat);return}
    if(bundle){
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      if(!btn.hasAttribute('href'))return;
      setServices(btn.dataset.services.split(','));
      location.hash='estimate';
      one('#estimate').scrollIntoView();
    }
    if(add){if(picked.has(add))picked.delete(add);else picked.add(add)}
    if(remove)picked.delete(remove);
    update();
  });
  one('#b-options').onchange=e=>{
    if(e.target.checked)picked.add(e.target.value);
    else picked.delete(e.target.value);
    update();
  };
  function edit(){
    one('#b-notice').textContent='';
    one('#b-copy').disabled=one('#b-file').disabled=!draft.value.trim();
  }
  draft.oninput=edit;
  one('#b-build').onclick=()=>{
    const goal=one('#b-goal').value.trim(), date=one('#b-date').value.trim();
    if(!goal&&!picked.size){
      one('#b-error').textContent=t('Выберите услуги или опишите задачу.','Select services or describe your project.');
      one('#b-goal').focus();return;
    }
    draft.value=[
      t('Привет, Rivetmint! Хочу обсудить проект для бизнеса.','Hi Rivetmint! I’d like to discuss a business project.'),
      packageName()?t('Пакет — ','Package — ')+packageName():'',
      picked.size?t('Услуги — ','Services — ')+chosen().map(item=>item[language].name).join(', '):'',
      goal, date?t('Желаемый срок — ','Target date — ')+date:'',
      picked.size?t('Предварительная смета — ','Base estimate — ')+prices(priceSum()).join(t(' или ',' or ')):'',
      t('Подскажите, что понадобится для старта, итоговую стоимость и сроки.','Please let me know what you need to get started, along with a quote and timeline.')
    ].filter(Boolean).join('\n\n');
    edit();result.showModal();
  };
  one('#b-result .close').onclick=()=>result.close();
  one('#b-copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(draft.value);one('#b-notice').textContent=t('Скопировано','Copied')}
    catch{draft.select();one('#b-notice').textContent=t('Скопируйте выделенный текст.','Copy the selected text.')}
  };
  one('#b-file').onclick=()=>{
    const url=URL.createObjectURL(new Blob(['\uFEFF',draft.value],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='Rivetmint-Business-'+language+'.txt';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  };
  function showSection(){
    const match=items.find(i=>'#service-'+i.id===location.hash);
    if(!match)return;
    changeCategory(match.group);
    const el=one('#service-'+match.id);
    el.querySelector('details').open=true;el.scrollIntoView();
    one('.switch').hash=location.hash;
  }
  filter('web');update();showSection();
  window.addEventListener('hashchange',showSection);
})();
