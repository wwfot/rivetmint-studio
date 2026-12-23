(() => {
  const root=document.getElementById('cases');
  if(!root)return;
  const ru=document.documentElement.lang==='ru', t=(ruText,enText)=>ru?ruText:enText;
  const q=s=>root.querySelector(s);
  const svg=d=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
  const cases=[
    [t('Магазин','Shop'),'M4 8h16l1 13H3z M9 10V6a3 3 0 0 1 6 0v4','SOLA Coffee',t('Для обжарщика кофе','For a coffee roaster'),t('В одной карточке покупатель выбирает помол и вес упаковки. В корзине каждое сочетание хранится отдельно, поэтому можно сразу заказать кофе для двух способов заваривания.','Shoppers choose the grind and bag size on one product page. Each combination gets its own cart line, so they can order two brewing styles together.'),'shop,brand'],
    [t('Аналитика','Analytics'),'M4 4v16h16M8 16v-4m5 4V6m5 10V9','Forma',t('Для отдела продаж','For a sales team'),t('Руководитель видит оборот двух точек и всего бизнеса за неделю. Сравните магазины по дням, количеству заказов и среднему чеку.','A weekly snapshot of two stores, separately or together. Compare daily sales, order volume and average order value across locations.'),'dashboard,crm'],
    [t('Онлайн-запись','Booking'),'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 11h18M8 16h2','Lume Studio',t('Для салона красоты','For a beauty studio'),t('После выбора услуги клиенту видны только те окна, в которые она поместится. В конце можно проверить время и стоимость визита.','Clients only see openings that fit the selected service. The final screen lets them review the time and cost of their appointment.'),'booking,bot']
  ];
  root.innerHTML=`<h2>${t('Проекты в действии','Projects in action')}</h2>
  <p>${t('Попробуйте три интерактивных концепта. Данные вымышлены, заказы и записи никуда не отправляются.','Try three interactive concepts. All data is fictional. No orders or bookings are submitted.')}</p>
  <div class="ex-tabs" role="group" aria-label="${t('Демонстрации','Demos')}">${cases.map(([name,icon],i)=>`<button data-ex="${i}">${svg(icon)}${name}</button>`).join('')}</div>
  <div class="ex-grid"><div class="ex-window"></div><div class="ex-info"><small></small><h3></h3><p></p><a class="btn" href="#estimate">${t('Рассчитать похожий проект','Estimate a similar project')} ↗</a></div></div>`;
  const panel=q('.ex-window');
  const money=n=>new Intl.NumberFormat(ru?'ru-RU':'en-IE',{maximumFractionDigits:0,style:'currency',currency:ru?'RUB':'EUR'}).format(n);
  const opts=(id,labels,value)=>'<div class="ex-options">'+labels.map((s,i)=>`<button data-${id}="${i}" aria-pressed="${i===value}">${s}</button>`).join('')+'</div>';
  const cart=[0,0,0,0];
  const sizes=['250 '+t('г','g'),'1 '+t('кг','kg')], grinds=[t('Зерно','Whole bean'),t('Под фильтр','Filter grind')];
  let size=0,grind=0,bag=false;
  const price=i=>t([990,3450],[14,45])[i%2];
  function coffee(){
    const total=cart.reduce((a,b)=>a+b,0);
    const sum=cart.reduce((a,b,i)=>a+b*price(i),0);
    panel.innerHTML=`<div class="ex-line"><b class="ex-sola">SOLA<span>®</span></b><button data-bag>${bag?'← '+t('К товару','Back'):svg(cases[0][1])+t('Корзина','Bag')+' ('+total+')'}</button></div>
    <div class="ex-coffee"><img src="assets/coffee.webp" alt="SOLA Coffee" width="360" height="360">
    <div>${bag?`<strong>${total?t('Корзина','Your bag'):t('Корзина пуста','Your bag is empty')}</strong>
      ${cart.map((n,i)=>n?`<div class="ex-row"><div>${sizes[i%2]} · ${grinds[i>>1]}<br><b>${money(price(i)*n)}</b></div><div><button data-less="${i}" aria-label="${t('Убрать','Remove')}">−</button>${n}<button data-more="${i}" aria-label="${t('Добавить','Add')}">+</button></div></div>`:'').join('')}
      <div class="ex-row"><b>${t('Итого','Total')}</b><b>${money(sum)}</b></div>`
    :`<small>01　/　SINGLE ORIGIN</small><strong>Finca Rosa</strong>
    <span>${t('Колумбия · Абрикос, карамель и миндаль','Colombia · Apricot, caramel and almond')}</span>
    ${opts('size',sizes,size)}${opts('grind',grinds,grind)}
    <button class="ex-solid" data-add>${t('В корзину','Add to bag')}　·　${money(price(size))}</button>`}</div></div>`;
  }
  let store=0;
  function sales(){
    const data=[[41,53,34,60,55,72,65],[38,27,42,36,64,56,71]];
    const count=[314,282];
    const v=data[0].map((n,i)=>store?data[store-1][i]:n+data[1][i]);
    const sum=v.reduce((a,b)=>a+b,0)*(ru?1000:10),orders=store?count[store-1]:count[0]+count[1];
    const path=v.map((n,i)=>(i?'L':'M')+(i*100+10)+' '+(168-n)).join('');
    panel.innerHTML=`<div class="ex-line"><b>◩　Forma</b><span>${t('1–7 июня','1–7 June')}</span></div>
      ${opts('store',t(['Все точки','Центр','Парк'],['All stores','Central','Park']),store)}
      <div class="ex-metrics">${t(['Выручка','Заказы','Средний чек'],['Revenue','Orders','Avg. order']).map((k,i)=>`<div>${k}<b>${[money(sum),orders,money(sum/orders)][i]}</b></div>`).join('')}</div>
      <svg viewBox="0 0 620 180" width="100%" aria-hidden="true"><defs><linearGradient id="ex-fade" x2="0" y2="1"><stop stop-color="#6ce2dc" stop-opacity=".5"/><stop offset="1" stop-color="#6ce2dc" stop-opacity=".01"/></linearGradient></defs>
      <path d="M10 28H610M10 73H610M10 118H610M10 163H610" stroke="#394061" stroke-dasharray="4"/>
      <path d="${path}V168H10Z" fill="url(#ex-fade)"/><path d="${path}" fill="none" stroke="#71eae8" stroke-width="4" stroke-linejoin="round"/>
      ${v.map((n,i)=>`<circle cx="${i*100+10}" cy="${168-n}" r="6" stroke="#101431" stroke-width="3" fill="#89fff2"/>`).join('')}</svg>
      <div class="ex-days">${v.map((n,i)=>`<span>${t(['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],['Mo','Tu','We','Th','Fr','Sa','Su'])[i]}<b>${ru?n+' тыс.':'€'+n*10}</b></span>`).join('')}</div>`;
  }
  const styles=t(['Укладка','Стрижка','Окрашивание'],['Styling','Haircut','Coloring']);
  const durations=[30,60,90];
  let day=0,style=1,slot=0,review=false;
  function visit(){
    const dates=Array.from({length:3},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i+1);return d.toLocaleDateString(ru?'ru-RU':'en-GB',{month:'short',day:'numeric'})});
    const times=[[600,780,870,1080],[630,750,900,1050],[660,780,960,1020]][day].filter((n,i)=>[90,30,90,60][i]>=durations[style]);
    const stamp=n=>Math.floor(n/60)+':'+(n%60?'30':'00');
    const total=money(t([1900,3500,5900],[28,49,85])[style]);
    panel.innerHTML=`<div class="ex-line"><b class="ex-lume">Lume<i> studio</i></b><span>${t('Мастер · Анна','Stylist · Anna')}</span></div>
    ${review?`<strong>${t('Ваш визит','Your appointment')}</strong><div class="ex-summary">${styles[style]} · ${total}<br>${dates[day]}　/　${stamp(times[slot])} – ${stamp(times[slot]+durations[style])}</div><span>${t('Демо. Время не забронировано.','Demo. No appointment has been booked.')}</span>`
    :`${opts('style',styles,style)}
    <div class="ex-line"><b>${t('Дата и время','Date and time')}</b><span>${durations[style]} ${t('мин','min')} · ${total}</span></div>
    ${opts('day',dates,day)}${opts('slot',times.map(stamp),slot)}`}
    <button class="ex-solid" data-review>${review?t('← Изменить','← Edit'):t('Проверить запись →','Review booking →')}</button>`;
  }
  let active=0;
  const draw=()=>[coffee,sales,visit][active]();
  function show(i){
    active=i;
    const [,,name,tag,context,preset]=cases[i];
    root.querySelectorAll('[data-ex]').forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
    panel.className='ex-window ex-app'+i;
    q('.ex-info small').textContent=tag;
    q('.ex-info h3').textContent=name;
    q('.ex-info p').textContent=context;
    q('.ex-info a').dataset.preset=preset;
    draw();
  }
  root.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const [key,value]=Object.entries(button.dataset)[0],n=Number(value);
    if(key==='ex'){remember(n);show(n);return}
    const actions={
      bag:()=>bag=!bag,size:()=>size=n,grind:()=>grind=n,
      add:()=>{cart[grind*2+size]++;bag=true},more:()=>cart[n]++,less:()=>cart[n]--,
      store:()=>store=n,style:()=>{style=n;slot=0},day:()=>{day=n;slot=0},slot:()=>slot=n,review:()=>review=!review
    };
    actions[key]();draw();
    (q('[data-'+key+'="'+value+'"]')||q('[data-bag]'))?.focus({preventScroll:true});
  });
  const demos = ['sola','forma','lume'];
  document.querySelectorAll('[data-print]').forEach(link => link.addEventListener('click', () => {
    const tab = q('[data-ex="' + link.dataset.print + '"]');
    if(tab) {
      tab.click();
      tab.focus({preventScroll:true});
    }
  }));
  function remember(i) {
    const here = new URL(location.href);
    const alt = document.querySelector('.switch');
    here.searchParams.set('demo',demos[i]);
    if(location.protocol!=='file:') history.replaceState(null,'',here);
    if(alt) alt.search='?demo='+demos[i];
  }
  const initial=demos.indexOf(new URLSearchParams(location.search).get('demo'));
  show(Math.max(0,initial));
  if(initial>=0)remember(initial);
})();
