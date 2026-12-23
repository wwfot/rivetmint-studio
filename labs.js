(() => {
  'use strict';
  const root = document.getElementById('labs');
  if (!root) return;
  const ru = document.documentElement.lang === 'ru';
  const t = (a,b) => ru ? a : b;
  const $ = sel => root.querySelector(sel);
  const icon = path => '<svg fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
  const arrow = icon('M4 12h16m-7-7 7 7-7 7');
  const tabs = [
    ['item',t('3D-предмет','3D item'),'M12 2 3 7v10l9 5 9-5V7L12 2 M3 7l9 5 9-5 M12 12v10'],
    ['menu-demo',t('Инвентарь','Inventory'),'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'],
    ['launcher',t('Лаунчер','Launcher'),'M3 4h18v14H3z M8 21h8 M10 8l5 3-5 3z'],
    ['textures',t('Текстуры','Textures'),'M12 2v20 M8 4H3v16h5 M16 4h5v16h-5 M16 10l5-5 M16 15l5-5 M16 20l5-5'],
    ['quest',t('Задание','Quest'),'M6 22V3h8l1 2h6l-3 5 3 5h-7l-1-2H6'],
    ['character',t('Персонаж','Character'),'M4 6h16v13H4z M12 6V2 M8 11v2 M16 11v2 M2 10v5 M22 10v5']
  ];
  root.innerHTML='<div class="lb-tabs" role="group" aria-label="'+t('Демонстрации','Demos')+'">'+
    tabs.map(([slug,label,path])=>'<button class="lb-tab" data-view="'+slug+'" aria-controls="lb-display">'+icon(path)+label+'</button>').join('')+
    '</div><div class="lb-part" id="lb-display"><div class="lb-stage"></div><div class="lb-content"></div></div>';
  const stage=$('.lb-stage'), panel=$('.lb-content');
  const button=(label,attr='',cls='lb-action')=>'<button type="button" class="'+cls+'" '+attr+'>'+label+'</button>';
  const options=(values,current=0,colors=[])=>'<div class="lb-group">'+values.map((v,i)=>button((colors[i]?'<span class="lb-color" style="--c:'+colors[i]+'"></span>':'')+v,'data-option="'+i+'" aria-pressed="'+(i===current)+'"','lb-option')).join('')+'</div>';
  function bindOptions(change) {
    const buttons=[...panel.querySelectorAll('[data-option]')];
    buttons.forEach((b,i)=>b.onclick=()=>{
      buttons.forEach(el=>el.setAttribute('aria-pressed',el===b));
      change(i);
    });
  }
  function page(number,title,description,controls,service) {
    panel.innerHTML='<div class="lb-tag">Rivetmint Labs &nbsp; / &nbsp; 0'+number+'</div><h2>'+title+'</h2><p>'+description+'</p><div class="lb-controls">'+controls+'</div><a class="lb-link" href="'+t('index.html','en.html')+'#'+service+'">'+t('Обсудить похожий проект','Discuss a similar project')+arrow+'</a>';
  }
  // Orthographic software renderer. Mesh coordinates use Y up, Z facing the viewer.
  const sides=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[2,6,7,3],[0,3,7,4],[1,5,6,2]];
  const tintCache=new Map();
  function tint(hex,f){
    const key=hex+f;
    if(tintCache.has(key)) return tintCache.get(key);
    const n=parseInt(hex.slice(1),16);
    const out='rgb('+[16,8,0].map(i=>Math.min(255,Math.round(((n>>i)&255)*f))).join(',')+')';
    tintCache.set(key,out);
    return out;
  }
  // Rotation about a local joint allows linked legs, arms and articulated equipment.
  function render(ctx,w,h,angle,tilt,unit,offset,build) {
    const faces=[],c=Math.cos(angle),s=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
    function box(x,y,z,a,b,d,color,joint,tiles) {
      const corners=[];
      for(let i=0;i<8;i++){
        let X=x+([1,2,5,6].includes(i)?1:-1)*a/2,
            Y=y+([2,3,6,7].includes(i)?1:-1)*b/2, Z=z+(i<4?-1:1)*d/2;
        if(joint){
          const [py,pz,rad]=joint,co=Math.cos(rad),si=Math.sin(rad);
          [Y,Z]=[py+(Y-py)*co-(Z-pz)*si,pz+(Z-pz)*co+(Y-py)*si];
        }
        const depth=Z*c+X*s;
        corners.push([w/2+(X*c-Z*s)*unit,h*offset-(Y*ct-depth*st)*unit,depth*ct+Y*st]);
      }
      sides.forEach((ids,k)=>{
        const points=ids.map(i=>corners[i]),[p,q,r]=points;
        const cross=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
        if(cross<=0.01)return;
        const value=[.68,.98,.53,1.15,.82,.78][k];
        faces.push({d:points.reduce((sum,v)=>sum+v[2],0)/4,points,color:tint(color,value),texture:tiles&&tiles[k]});
      });
    }
    build(box);
    faces.sort((a,b)=>a.d-b.d);
    ctx.lineJoin='round';
    faces.forEach(({points,color,texture})=>{
      const [u,v,,z]=points;
      ctx.beginPath();
      points.forEach(([x,y])=>ctx.lineTo(x,y));
      ctx.closePath();ctx.fillStyle=color;ctx.fill();
      ctx.strokeStyle=color;ctx.lineWidth=.55;ctx.stroke();
      if(texture){
        ctx.save();
        ctx.transform((v[0]-u[0])/16,(v[1]-u[1])/16,(z[0]-u[0])/16,(z[1]-u[1])/16,u[0],u[1]);
        ctx.imageSmoothingEnabled=false;
        ctx.drawImage(texture,0,0);
        ctx.restore();
      }
    });
  }
  const palettes=[
    ['#14e2e8','#167ace','#114caa','#b7ffff','#2abafe'],
    ['#cd7dff','#8042eb','#49149b','#ffe1ff','#bb53fc'],
    ['#ff9149','#ec353d','#a12144','#fff7a4','#ff5450']
  ];
  const gold='#ffc650',cream='#fff0a5',navy='#183669',dark='#091a3e',white='#eafaff';
  function gem(box,pal,k=0) {
    // Layered cut crystal with a gold mechanical frame and emissive core.
    for(let i=-5;i<=5;i++){
      const radius=[3,3,3,2,1,0][Math.abs(i)];
      const size=radius*2+1;
      box(0,i,0,size,1,size,i<-2?pal[2]:i>2?pal[0]:pal[1]);
      if(radius>=1){
        for(const sign of [-1,1]){
          box(0,i,sign*(radius+.57),Math.max(1,size-2),1,.16,pal[i>1?3:i<0?4:0]);
          box(sign*(radius+.57),i,0,.16,1,Math.max(1,size-2),pal[i>1?3:i<0?1:4]);
        }
      }
    }
    if(k===1)return;
    for(const i of [-1,1]){
      box(0,i*3.1,0,7,.65,7,navy);
      box(0,i*3.55,0,6,.45,6,gold);
      for(const j of [-1,1]){
        box(i*3.25,0,j*3.25,1.15,6.6,1.15,dark);
        box(i*3.65,0,j*3.65,.5,5,.5,gold);
        for(const a of [-1,1]){
          box(i*3.35,a*2.8,j*3.35,1.75,1.55,1.75,gold);
          box(i*3.35,a*3.68,j*3.35,1.3,.32,1.3,cream);
        }
      }
    }
    for(const d of [-1,1]){
      for(let i=-2;i<=2;i++){
        const a=5-Math.abs(i)*2;
        box(0,i,d*3.75,a,1,.34,navy);
        box(d*3.75,i,0,.34,1,a,navy);
        if(a>1){
          box(0,i,d*3.98,a-2,1,.18,pal[3]);box(d*3.98,i,0,.18,1,a-2,pal[3]);
        }
      }
    }
  }
  function mascot(box,time,mode) {
    const cycle=Math.sin(time*5), walk=mode===1, wave=mode===2;
    const rise=walk?.27*Math.abs(cycle):.16*Math.sin(time*2.6);
    const y=rise-.5;
    // Small maintenance robot with a visor, rounded stepped helmet and spring antenna.
    const add=(x,h,z,w,a,d,c,j)=>box(x,h+y,z,w,a,d,c,j&&[j[0]+y,j[1],j[2]]);
    add(0,-.8,0,3.8,3.4,2.5,'#4387d2');
    add(0,-.6,1.24,2.8,2.25,.45,white);
    add(0,-.4,1.55,1.15,1.1,.25,navy);
    add(0,-.4,1.74,.65,.62,.18,'#3cffeb');
    add(0,-2.36,0,3.7,.58,2.5,navy);
    add(0,.92,0,4.7,.68,3.1,'#ff9342');
    const nod=Math.sin(time*2.6)*.055;
    const head=(...args)=>add(...args,[1.15,0,nod]);
    head(0,3.2,0,5.9,3.7,4,white);
    head(0,5.19,0,4.9,.55,3.45,'#acd9ff');
    head(0,3.12,2.04,5.15,2.65,.39,'#2c5eae');
    head(0,3.12,2.33,4.7,2.23,.34,dark);
    head(0,3.12,2.54,.68,.22,.11,'#57fbff');
    head(0,5.95,-.5,.25,1.2,.25,navy);
    head(0,6.67,-.5,.92,.92,.92,gold);
    for(const i of [-1,1]){
      head(i*2.99,3.2,-.12,.8,2,2.5,'#245abc');
      head(i*3.45,3.22,-.12,.25,1.18,1.22,'#29dfff');
      head(i*1.22,3.26,2.57,.52,Math.cos(time*2.3)>.978?.15:1.04,.2,'#50fff6');
      const arm=[.48,0,wave&&i===1?2.36+.45*Math.sin(time*7):walk?-i*cycle*.62:.15],
            leg=[-2.59,0,walk?i*cycle*.63:0];
      add(i*2.69,-.74,0,1.16,2.7,1.52,white,arm);
      add(i*2.69,-2.05,0,1.29,.94,1.62,navy,arm);
      add(i*2.69,-1.45,0,1.31,.3,1.66,gold,arm);
      add(i*1.04,-3.56,0,1.4,2.4,1.57,'#b4d7ff',leg);
      add(i*1.04,-4.75,.28,1.6,.94,2.21,'#2a63b6',leg);
      add(i*1.04,-5.27,.28,1.62,.28,2.26,navy,leg);
    }
  }
  function pixels(magic){
    const c=document.createElement('canvas');c.width=c.height=16;
    const g=c.getContext('2d');
    const colors=magic?['#211359','#4e339c','#6945bc','#9855eb','#c578ff','#f4e3ff']:['#442d37','#805859','#9b6c52','#b3886e','#dbaa83','#f7dda6'];
    for(let i=0;i<16;i++)for(let j=0;j<16;j++){
      const n=(i*17+j*31+i*j*11)%23;
      const seam=i%4===0||(j+(Math.floor(i/4)%2)*4)%8===0;
      g.fillStyle=colors[seam?0:(i%4===1?4:n<6?1:n>15?3:2)];
      g.fillRect(i,j,1,1);
    }
    if(magic){
      for(let i=0;i<16;i++) for(let j=0;j<16;j++){
        const d=Math.abs(7.5-i)+Math.abs(7.5-j);
        if(d===6||d<=3){
          g.fillStyle=d===6?'#70ecff':d<=2?'#e1fcff':'#40baff';
          g.fillRect(i,j,1,1);
        }
      }
    }
    return Array(6).fill(c);
  }
  let cleanup=()=>{};
  function model(kind) {
    const compare=kind===3,robot=kind===5;
    const label=compare?t('Граница сравнения','Comparison split'):t('Ракурс','Viewing angle');
    const toggle=button('', 'id="lb-play"','lb-option');
    const reset=button(t('Сбросить','Reset'),'id="lb-reset"','lb-option');
    const list=robot?[t('Покой','Idle'),t('Шаг','Walk'),t('Привет','Wave')]:[t('Лёд','Ice'),t('Аметист','Amethyst'),t('Лава','Lava')];
    page(kind+1,robot?t('Робот Риви','Rivi the robot'):compare?t('Два облика блока','Block makeover'):t('Сердце маяка','Beacon core'),
      robot?t('Переключайте движения механика студии. Поверните модель и посмотрите, как работают суставы рук и ног.','Switch the workshop robot’s moves. Turn the model to inspect the shoulder and hip joints.'):compare?t('Передвиньте границу. На одной геометрии сравниваются две текстуры 16×16, которые мы нарисовали для этой демонстрации.','Slide the divider to compare two original 16×16 textures on the same geometry.'):t('Рассмотрите воксельный артефакт с разных сторон. Выберите цвет кристалла и остановите вращение на нужном ракурсе.','Turn the voxel artifact to inspect its details. Pick a crystal color and pause the rotation at any angle.'),
      (compare?'':options(list,0,robot?[]:['#25cdeb','#a25bee','#fa7634']))+'<label class="lb-label">'+label+'<output id="lb-val"></output><input type="range" min="0" max="'+(compare?100:360)+'" step="1" id="lb-slide"></label><div class="lb-group">'+(compare?'':toggle)+reset+'</div>',robot?'video':'design');
    stage.innerHTML='<canvas aria-label="'+panel.querySelector('h2').textContent+'" class="lb-world"></canvas><div class="lb-hint">'+icon('M2 12h20M6 8l-4 4 4 4M18 8l4 4-4 4')+t('Потяните в сторону','Drag horizontally')+'</div>'+(compare?'<div class="lb-sign"><span>'+t('Кладка','Brick')+'</span><span>'+t('Руны','Runes')+'</span></div>':'');
    const can=$('.lb-world'),ctx=can.getContext('2d'),slider=$('#lb-slide'),play=$('#lb-play');
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let mode=0,angle=robot?22:34,active=!compare&&!still,position=50,frame=0,last=0,clock=0,drag=null;
    const texture=compare?[pixels(false),pixels(true)]:[];
    const sync=()=>{
      slider.value=Math.round(compare?position:angle);
      $('#lb-val').textContent=slider.value+(compare?'%':'°');
      if(play)play.textContent=active?t('Пауза','Pause'):robot?t('Запустить','Play'):t('Вращать','Rotate');
    };
    function draw(){
      const w=can.clientWidth,h=can.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
      if(!w||!h)return;
      if(can.width!==Math.round(w*dpr)||can.height!==Math.round(h*dpr)){
        can.width=Math.round(w*dpr);can.height=Math.round(h*dpr);
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,w,h);
      const unit=Math.min(w,h);
      for(let n=0;n<47;n++){
        const sz=n%4===0?3:1.5;
        ctx.fillStyle=n%3?'#7cdcff90':'#d5e7ff8a';
        ctx.fillRect(w*(n*71%97)/97,h*(.12+.7*(n*19%53)/53)+Math.sin(n+clock)*5,sz,sz);
      }
      if(compare){
        const edge=w*position/100;
        texture.forEach((tex,i)=>{
          ctx.save();ctx.beginPath();ctx.rect(i?edge:0,0,i?w-edge:edge,h);ctx.clip();
          render(ctx,w,h,.7,.45,unit*.435,.51,b=>b(0,0,0,1,1,1,white,null,tex));
          ctx.restore();
        });
        ctx.fillStyle='#fff';ctx.fillRect(edge-1,0,2,h);
        ctx.beginPath();ctx.arc(edge,h/2,16,0,2*Math.PI);ctx.fill();
        ctx.fillStyle='#163a78';ctx.font='bold 17px sans-serif';ctx.textAlign='center';ctx.fillText('↔',edge,h/2+6);
      }else if(robot){
        render(ctx,w,h,angle*Math.PI/180,.11,unit*.056,.525,b=>mascot(b,clock,mode));
      }else{
        render(ctx,w,h,angle*Math.PI/180,.34,unit*.061,.47+.013*Math.sin(clock*1.6),b=>gem(b,palettes[mode]));
      }
      sync();
    }
    function loop(time){
      if(!active)return;
      if(time-last>33){
        const sec=Math.min(.07,(time-last)/1000);
        last=time;clock+=sec;
        if(!robot)angle=(angle+19*sec)%360;
        draw();
      }
      frame=requestAnimationFrame(loop);
    }
    function run(on){cancelAnimationFrame(frame);active=on;draw();if(on)frame=requestAnimationFrame(loop);}
    if(play)play.onclick=()=>run(!active);
    if(!compare)bindOptions(i=>{mode=i;run(robot?true:active)});
    $('#lb-reset').onclick=()=>{angle=robot?22:34;clock=0;position=50;run(false);};
    slider.oninput=()=>{if(compare)position=+slider.value;else angle=+slider.value;run(robot&&active);};
    function dragTo(e){
      if(compare) position=Math.max(0,Math.min(100,(e.clientX-can.getBoundingClientRect().left)/can.clientWidth*100));
      else angle=((drag.angle+(e.clientX-drag.x)*.66)%360+360)%360;
      draw();
    }
    can.onpointerdown=e=>{drag={x:e.clientX,angle};can.setPointerCapture(e.pointerId);if(!robot)run(false);dragTo(e);};
    can.onpointermove=e=>{if(drag)dragTo(e)};
    can.onlostpointercapture=()=>{drag=null};
    const resize=new ResizeObserver(draw);resize.observe(can);
    run(active);
    cleanup=()=>{cancelAnimationFrame(frame);resize.disconnect();};
  }
  function launcher(){
    let timer;
    page(3,t('Выбор сборки','Modpack selection'),t('Поменяйте профиль и запустите демо обновления. Файлы игры не загружаются, установка и вход не требуются.','Choose a profile and simulate an update. This demo downloads no game files and requires no installation or login.'),
      options(['Aetheria','Frostveil'])+'<div class="lb-stat" id="lb-profile"></div><div class="lb-toggleline">'+button(t('Сбросить демо','Reset demo'),'id="lb-retry"','')+'</div>','launchers');
    stage.innerHTML='<div class="lb-window"><header>Rivetmint<small>'+t('ДЕМО','DEMO')+'</small></header><div class="lb-banner"></div><div class="lb-boot"><span id="lb-state" role="status"></span>'+button(t('Обновить','Update'),'id="lb-update"')+'</div><div class="lb-track"><i></i></div></div>';
    let which=0;
    const update=$('#lb-update');
    const select=i=>{
      clearInterval(timer);which=i;
      $('.lb-banner').textContent=i?'Frostveil':'Aetheria';
      $('.lb-banner').style.backgroundImage='linear-gradient(transparent 25%,#06112cbd),url(assets/'+(i?'trail':'castle')+'.webp)';
      $('#lb-profile').innerHTML=i?t('RPG · Мир ледников<small>Профиль для исследования подземелий и магии.</small>','RPG · Glacial world<small>A profile for dungeon exploration and magic.</small>'):t('SkyBlock · Небесные острова<small>Профиль для строительства и развития острова.</small>','SkyBlock · Sky islands<small>A profile for building and expanding an island.</small>');
      $('#lb-state').textContent=t('Доступен патч','Patch available');
      $('.lb-track i').style.width='0%';
      update.disabled=false;
      update.textContent=t('Обновить','Update');
    };
    update.onclick=()=>{
      let i=0;update.disabled=true;
      const tick=()=>{
        $('#lb-state').textContent=[t('Проверка','Checking'),t('Подготовка','Preparing'),t('Проверка версии','Version check'),t('Профиль готов','Profile ready')][i];
        $('.lb-track i').style.width=25*(i+1)+'%';
        update.textContent=i===3?t('Готово','Ready'):25*(i+1)+'%';
        if(i===3)clearInterval(timer);
        i++;
      };
      timer=setInterval(tick,670);tick();
    };
    bindOptions(select);select(0);$('#lb-retry').onclick=()=>select(which);
    cleanup=()=>clearInterval(timer);
  }
  function inventory(quest){
    const labels=[t('Аквамарин','Aquamarine'),t('Аметист','Amethyst'),t('Янтарь','Amber'),t('Сердце маяка','Beacon core'),t('Кристалл ночи','Night core'),t('Солнечное ядро','Solar core')];
    const powers=[t('Ускорение пловца','Swimming speed'),t('Ночное зрение','Night vision'),t('Тепло в горах','Warmth in the mountains'),t('Свет на тропе','Trail light'),t('Подсветка рун','Rune detection'),t('Пламя на клинке','Flaming blade')];
    let selected=0,equipped=-1,step=0,claimed=false;
    const target=[2,0,1];
    page(quest?5:2,quest?t('Зажечь маяк','Light the beacon'):t('Снаряжение','Equipment'),
      quest?t('Вставьте три кристалла в указанном порядке. За завершение вы получите одно ядро. Прогресс хранится только до выхода из демо.','Place three crystals in the indicated order, then collect a single core. Progress lasts until you leave the demo.'):t('Выберите артефакт, чтобы увидеть его эффект. Примерьте разные предметы в одном активном слоте.','Select an artifact to see its effect. Equip different items in the single active slot.'),
      '<div class="lb-stat" role="status" id="lb-info"></div>'+(quest?'<div class="lb-track lb-track-light"><i></i></div>':'')+'<div class="lb-btnrow">'+button('', 'id="lb-use"')+(quest?button(t('Заново','Reset'),'id="lb-clear"','lb-option'):'')+'</div>','plugins-custom');
    stage.innerHTML='<div class="lb-window"><header>'+t('Артефакты','Artifacts')+'<small>'+t('ДЕМО','DEMO')+'</small></header><div class="lb-grid"></div><div class="lb-boot" id="lb-current"></div></div>';
    const grid=$('.lb-grid'),info=$('#lb-info'),action=$('#lb-use');
    const slots=labels.slice(0,quest?3:6).map((label,i)=>{
      const el=document.createElement('button');
      el.className='lb-slot';el.setAttribute('aria-label',label);
      el.innerHTML='<canvas aria-hidden="true" width="240" height="180"></canvas><span class="lb-badge"></span>';
      el.title=label;grid.append(el);
      render(el.querySelector('canvas').getContext('2d'),240,180,.59,.26,12,.5,b=>gem(b,palettes[i%3],i<3?1:0));
      el.onclick=()=>{
        selected=i;
        if(!quest){refresh();return;}
        if(i===target[step]){step++;refresh();}
        else refresh(t('Нужен другой кристалл. ','Try a different crystal. '));
      };
      return el;
    });
    function refresh(note=''){
      slots.forEach((s,i)=>{
        const ordinal=target.slice(0,step).indexOf(i);
        s.disabled=quest&&ordinal>=0;
        s.setAttribute('aria-pressed',String(quest?ordinal>=0:i===selected));
        const badge=s.querySelector('.lb-badge');
        badge.textContent=quest?(ordinal>=0?'✓ '+(ordinal+1):''):(equipped===i?'✓':String(i+1));
        badge.hidden=!badge.textContent;
      });
      if(quest){
        $('#lb-current').textContent=target.map((n,i)=>(step>i?'✓ ':'')+labels[n]).join(' → ');
        $('.lb-track i').style.width=step/3*100+'%';
        info.textContent=claimed?t('Ваша награда — Сердце маяка × 1.','Your reward is Beacon core × 1.'):step===3?t('Маяк зажжён!','Beacon lit!'):note+t('Выберите кристалл «','Select ')+labels[target[step]]+t('»','')+' · '+step+' / 3';
        action.disabled=step!==3||claimed;
        action.textContent=claimed?t('Получено','Claimed'):t('Забрать награду','Claim reward');
      }else{
        $('#lb-current').textContent=equipped<0?t('Активный слот свободен','Active slot empty'):t('Активно — ','Equipped — ')+labels[equipped];
        info.innerHTML=labels[selected]+'<small>'+powers[selected]+'</small>';
        action.textContent=equipped===selected?t('Снять','Unequip'):equipped<0?t('Экипировать','Equip'):t('Заменить','Swap');
      }
    }
    action.onclick=()=>{if(quest){if(step===3)claimed=true;}else equipped=equipped===selected?-1:selected;refresh();};
    if(quest)$('#lb-clear').onclick=()=>{step=0;claimed=false;refresh();};
    refresh();
  }
  let current=-1;
  function show(){
    const at=Math.max(0,tabs.findIndex(([slug])=>slug===location.hash.slice(1)));
    const locale=document.querySelector('a.switch');
    if(locale&&location.hash==='#'+tabs[at][0])locale.hash=location.hash;
    if(current===at)return;
    current=at;
    cleanup();cleanup=()=>{};
    stage.replaceChildren();
    root.querySelectorAll('.lb-tab').forEach((el,i)=>el.setAttribute('aria-pressed',String(at===i)));
    if(at===2)launcher();
    else if(at===1||at===4)inventory(at===4);
    else model(at);
  }
  root.querySelectorAll('.lb-tab').forEach(button=>button.onclick=()=>{
    history.replaceState(null,'','#'+button.dataset.view);
    show();
  });
  window.addEventListener('hashchange',show);
  show();
})();
