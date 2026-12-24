(() => {
  'use strict';
  const $ = (s,from=document)=>from.querySelector(s);
  const all = (s,from=document)=>Array.from(from.querySelectorAll(s));
  const ru=document.documentElement.lang==='ru';
  const t=(r,e)=>ru?r:e;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(pointer: fine)');
  const speed={ease:'power3.out',duration:.72};
  gsap.registerPlugin(ScrollTrigger);
  const mm=gsap.matchMedia();
  const controller=new AbortController();
  const listen=(target,type,fn,opts={})=>target.addEventListener(type,fn,{...opts,signal:controller.signal});
  const visible=(el)=>{const box=el.getBoundingClientRect();return box.bottom>0&&box.top<innerHeight};
  const move=(el,from,duration=.55)=>{
    if(!reduce.matches)gsap.fromTo(el,from,{...speed,duration,opacity:1,y:0,overwrite:true,clearProps:'transform,opacity'});
  };
  const makeMarks=(node,n,style)=>{
    const children=Array.from({length:n},(_,i)=>{const el=document.createElement('i');style(el,i,n);return el});
    node.append(...children);return children;
  };
  const ribs=makeMarks($('.ribs'),32,(e,i)=>e.style.height=(38+62*Math.sin(i/31*Math.PI))+'%');
  const ticks=makeMarks($('.ticks'),100,(e,i)=>e.style.transform='rotate('+i*3.6+'deg)');
  const fan=makeMarks($('.fan'),62,(e,i,n)=>e.style.setProperty('--a',360*i/n+'deg'));

  const menu=$('#menu'),links=$('#links'),start=$('#start');
  function toggleMenu(on){links.classList.toggle('open',on);menu.setAttribute('aria-expanded',String(on))}
  menu.onclick=()=>toggleMenu(!links.classList.contains('open'));
  listen(document,'click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
  listen(document,'keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){toggleMenu(false);menu.focus()}});
  const open=()=>{start.showModal();move(start,{opacity:.1,y:22},.38)};
  all('[data-start]').forEach(btn=>btn.onclick=open);
  $('.close').onclick=()=>start.close();
  start.onclick=e=>{const box=start.getBoundingClientRect();if(e.target===start&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))start.close()};
  const header=$('.top'),chapters=all('main>section');
  let current;
  const themeColor=$('meta[name="theme-color"]');
  function chapter(){
    const at=chapters.filter(s=>s.getBoundingClientRect().top<=header.offsetHeight+6).at(-1)||chapters[0];
    if(at===current)return;
    current=at;
    header.classList.toggle('sky',at.id==='home');
    themeColor.content=at.id==='home'?'#438ed6':at.id==='contact'?'#dceef8':at.id==='expertise'?'#eef6fb':'#ffffff';
    header.classList.toggle('mist',at.id==='expertise');
    header.classList.toggle('fresh',at.id==='contact');
    for(const a of all('nav a'))if(a.hash==='#'+at.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    $('.locale').hash=at===chapters[0]?'':at.id;
  }
  listen(window,'scroll',chapter,{passive:true});chapter();

  const word=$('#word');
  word.setAttribute('aria-label',word.textContent);
  word.innerHTML=[...word.textContent].map(char=>'<span aria-hidden="true">'+char+'</span>').join('');
  function fit(){
    word.style.setProperty('--fit',Math.min(1.16,document.documentElement.clientWidth*.914/word.offsetWidth));
  }
  fit();document.fonts.ready.then(()=>{fit();ScrollTrigger.refresh()});
  listen(window,'resize',fit);

  // The scene follows the object between chapters. One GL context is
  // shared; a rendered poster remains visible until its first frame.
  const hero=$('#hero-model'),rig=$('#rig-model'),button=$('#explode');
  const state={intro:0,scroll:0,open:0,process:0,turn:0,vertical:0,x:0,y:0};
  let slow=0,quality=1;
  let model,stage,animating=false,spin=0,then=0,lastDraw=0,dirty=true;
  const resting=new Map([[hero,'mint/unit0.webp?v=68'],[rig,'mint/unit3.webp?v=68']]);
  let posterOnly=false;
  async function load(){
    if(navigator.connection?.saveData)return;
    try{
      const api=await import('./assembly.js?v=68');
      if(controller.signal.aborted)return;
      model=api.assembly();
      separation.hidden=false;
      listen(model.canvas,'webglcontextlost',event=>{
        event.preventDefault();posterOnly=true;separation.hidden=true;stage?.classList.remove('live');stop();
      });
      listen(model.canvas,'webglcontextrestored',()=>{posterOnly=false;separation.hidden=false;stage=null;wake()});
      wake();
    }catch{posterOnly=true}
  }
  function stop(){animating=false;gsap.ticker.remove(frame)}
  function frame(now){
    if(!model||posterOnly||document.hidden){stop();return}
    const dest=visible(hero)?hero:visible(rig)?rig:null;
    if(!dest){stop();return}
    if(dest!==stage){
      stage?.classList.remove('live');dest.append(model.canvas);stage=dest;dirty=true;
    }
    const elapsed=now-then,dt=Math.min(.05,elapsed);then=now;
    // Reduce fill cost after sustained pressure. Ignore pauses between scenes.
    if(!reduce.matches && elapsed<.15 && quality>.72){
      slow=elapsed>.031?slow+1:Math.max(0,slow-1);
      if(slow>=14){quality=quality===1 ? .84 : .72;slow=0}
    }
    // Allow slower renderers to settle, and draw only on demand for reduced motion.
    if(!dirty&&now-lastDraw<.015)return;
    lastDraw=now;
    if(!reduce.matches)spin+=dt;
    const go=dest===hero;
    const p=go?state.scroll:state.process;
    const explode=go?Math.min(1,state.open+.85*p+state.intro*.68):1-p;
    model.paint(stage.clientWidth,stage.clientHeight,{
      a:state.vertical+state.y+(go?-.62*p:.58*(1-p))+.056*Math.sin(spin*.53),
      b:state.turn+state.x+(go?p*.8+state.intro*.98:Math.PI*2*p)+.13*Math.sin(spin*.37),
      c:(go?p*.46-state.intro*.32:1-p)+.035*Math.sin(spin*.38),
      quality:reduce.matches?1:quality,time:spin,explode,zoom:go?1-.19*state.intro:1
    });
    stage.classList.add('live');
    dirty=false;
    if(reduce.matches||start.open)stop();
  }
  function wake(){
    dirty=true;
    if(!model||animating||document.hidden||posterOnly)return;
    animating=true;gsap.ticker.add(frame);
  }
  const observer=new IntersectionObserver(wake);
  observer.observe(hero);observer.observe(rig);
  const size=new ResizeObserver(wake);size.observe(hero);size.observe(rig);
  listen(document,'visibilitychange',wake);listen(start,'close',wake);
  const cursor=$('#pointer');
  const setCursor=(x,y)=>gsap.set(cursor,{x:x-30,y:y-30});
  const shift=(x,y)=>gsap.to(state,{x,y,duration:.85,ease:speed.ease,overwrite:'auto',onUpdate:wake});
  let drag;
  for(const node of [hero,rig]){
    node.onpointerdown=e=>{
      if(!node.classList.contains('live')||!e.isPrimary||e.button!==0)return;
      node.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,h:state.turn,v:state.vertical};
    };
    node.onpointermove=e=>{
      if(!node.classList.contains('live'))return;
      if(drag){
        state.turn=drag.h+(e.clientX-drag.x)*5/node.offsetWidth;
        state.vertical=drag.v+(e.clientY-drag.y)*4/node.offsetHeight;
        wake();
      }else if(!reduce.matches&&e.pointerType==='mouse'){
        shift((e.clientX/innerWidth-.5)*.8,(e.clientY/innerHeight-.5)*.44);
      }
      if(!reduce.matches&&e.pointerType==='mouse'){
        setCursor(e.clientX,e.clientY);
        if(!node.classList.contains('motion')){
          node.classList.add('motion');
          gsap.to(cursor,{opacity:1,duration:.16});
        }
      }
    };
    node.onlostpointercapture=()=>{drag=null};
    node.onpointerleave=()=>{
      gsap.to(cursor,{opacity:0,duration:.14,overwrite:'auto'});
      node.classList.remove('motion');if(!reduce.matches)shift(0,0);
    };
  }
  const separation=$('#separation');
  function labelShape(open){
    button.setAttribute('aria-pressed',String(open));
    $('span',button).textContent=open?t('Собрать форму','Assemble'):t('Разобрать форму','Disassemble');
    $('img',hero).src=open?'mint/unit3.webp?v=68':resting.get(hero);
  }
  separation.oninput=()=>{
    gsap.killTweensOf(state,'open');
    state.open=separation.valueAsNumber/100;
    labelShape(state.open>.01);wake();
  };
  button.onclick=()=>{
    const on=button.getAttribute('aria-pressed')!=='true';
    labelShape(on);
    gsap.to(state,{open:on?1:0,duration:reduce.matches?0:1.04,ease:'power3.inOut',overwrite:'auto',onUpdate(){
      separation.value=Math.round(state.open*100);wake();
    }});
  };
  load();

  // Six related line studies: stacks, rosette, frames, lattice, waves and helix.
  const wire=$('#wire'),pen=wire.getContext('2d');
  let mode=0,wireTime=0,wireIn=false,wireLast=0;
  function specimen(){
    const w=wire.clientWidth,h=wire.clientHeight,dpr=Math.min(2,devicePixelRatio);
    if(!w||!h)return;
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(wire.width!==width||wire.height!==height){wire.width=width;wire.height=height}
    const k=Math.min(w/2.95,h/2.28)*dpr;
    pen.resetTransform();pen.clearRect(0,0,width,height);pen.setTransform(k,0,0,k,width/2,height/2);
    const n=mode===3?26:44;
    for(let i=0;i<n;i++){
      const u=i/(n-1),v=2*u-1,z=wireTime;
      pen.beginPath();pen.lineWidth=(i%7===0?1.7:1.05)*dpr/k;
      pen.strokeStyle=i%7===0?'#294e68':'#5087ab';
      pen.globalAlpha=.52+.45*Math.sin(u*Math.PI);
      if(mode===0||mode===2){
        pen.save();
        if(mode===0){pen.translate(0,v*.64);pen.scale(1,.38);pen.rotate(.59+.42*Math.sin(u*4+z))}
        else{pen.rotate(v*.44+.23*Math.sin(z+u*5));pen.scale(1-u*.8,1-u*.8)}
        pen.roundRect(-.98,-.66,1.96,1.32,.09);pen.restore();
      }else if(mode===1){
        const a=u*Math.PI*2+z*.2;
        pen.ellipse(.5*Math.cos(a),.51*Math.sin(a),.79,.315,a+Math.cos(3*a+z)*.95,0,Math.PI*2);
      }else if(mode===3){
        for(let j=0;j<n;j++){
          const a=j/(n-1)*2-1;
          const y=.53*(a+v)-.32*Math.cos(4*a+z)*Math.cos(3*v+z);
          pen.moveTo((a-v)*.68,y);pen.lineTo((a-v)*.68,y-.15);
        }
      }else if(mode===4){
        for(let j=0;j<125;j++){
          const q=j/124*2-1;pen.lineTo(q*1.35,.31*v+.68*Math.sin(5*q+v+z)*Math.cos(q*2.35-u));
        }
      }else{
        pen.ellipse(v*.86,.31*Math.sin(v*3.7+z),.38,.73,.6*Math.cos(v*3+z),0,Math.PI*2);
      }
      pen.stroke();
    }
  }
  function wireTick(time){
    if(time-wireLast<.032)return;
    wireTime+=Math.min(.055,time-wireLast)*.65;wireLast=time;specimen();
  }
  function wireMotion(){
    gsap.ticker.remove(wireTick);specimen();
    if(wireIn&&!reduce.matches)gsap.ticker.add(wireTick);
  }
  const wireObs=new IntersectionObserver(([e])=>{wireIn=e.isIntersecting;wireMotion()});wireObs.observe(wire);
  listen(window,'resize',specimen);listen(reduce,'change',()=>{wireMotion();wake()});
  function press(list,i){list.forEach((v,j)=>v.setAttribute('aria-pressed',String(i===j)))}
  const skills=all('[data-ability]'),notes=all('.spec-copy');
  function showSkill(i){
    if(mode===i)return;
    mode=i;press(skills,i);
    notes.forEach((v,j)=>v.hidden=j!==i);
    move(notes[i],{y:12,opacity:0},.36);specimen();
    if(!reduce.matches)gsap.fromTo(wire,{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.46,ease:speed.ease,overwrite:true});
  }
  skills.forEach((el,i)=>{
    el.onpointerenter=e=>{if(e.pointerType==='mouse'&&fine.matches)showSkill(i)};
    el.onfocus=()=>showSkill(i);
    el.onclick=()=>showSkill(i);
    el.onkeydown=e=>{
      if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();skills[(i+(e.key==='ArrowDown'?1:5))%6].focus()}
    };
  });
  // Live product studies, deliberately separate from client work.
  const cases=all('.case'),select=all('.case-select button');
  const captions=[$('#case-note').textContent,t('Предметная съёмка в 3D. Выберите отделку наушников.','3D product study. Pick a headphone finish.'),t('Генератор постеров. Измените форму и сохраните изображение.','Poster generator. Adjust the form and save a print.')];
  const print=$('#print'),bend=$('#bend');
  function poster(){
    print.width=2160;print.height=1350;
    const ctx=print.getContext('2d'),v=bend.value/100;
    ctx.fillStyle='#577d99';ctx.fillRect(0,0,2160,1350);
    ctx.translate(1080,675);ctx.rotate(-.27);
    for(let j=0;j<161;j++){
      const z=j/160*2-1;
      ctx.beginPath();
      for(let x=-1420;x<=1420;x+=7){
        const u=x/960,a=u*4+z*(v*5+.72),r=2*v+1;
        ctx.lineTo(x+Math.sin(a*.71)*130,z*245+(Math.cos(a+.6)*300+128*Math.sin(u*3-z*r))*(.87+.34*Math.cos(u*6+z*r)));
      }
      ctx.lineWidth=j%8===0?3.9:2.6;ctx.strokeStyle=j%8===0?'#cce9f7':'#ffffff';ctx.stroke();
    }
  }
  bend.oninput=poster;
  $('#save').onclick=()=>print.toBlob(blob=>{
    const a=document.createElement('a');a.download='RivetMint-Drift-'+bend.value+'.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  });
  let active=0,transition;
  function changeCase(next,direction=1){
    const i=(next+3)%3;
    if(i===active)return;
    transition?.progress(1);
    const old=cases[active],dest=cases[i];active=i;
    if(i===2)poster();
    dest.hidden=false;dest.inert=false;old.inert=true;dest.style.zIndex=2;
    press(select,i);$('#case-note').textContent=captions[i];
    const end=()=>{old.hidden=true;dest.style.zIndex='';gsap.set([old,dest],{clearProps:'clipPath,transform'})};
    if(reduce.matches){end();return}
    transition=gsap.timeline({defaults:speed,onComplete:end})
      .to(old,{xPercent:-direction*9},0)
      .fromTo(dest,{clipPath:direction>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0%)'},0)
      .fromTo($('h3',dest),{opacity:.15},{opacity:1},.08);
  }
  select.forEach((el,i)=>el.onclick=()=>changeCase(i,i>active?1:-1));
  $('#prev').onclick=()=>changeCase(active-1,-1);$('#next').onclick=()=>changeCase(active+1);
  let swipe;
  listen($('.product'),'touchstart',e=>{swipe=e.target.closest('input,button')?null:e.touches[0]},{passive:true});
  listen($('.product'),'touchend',e=>{
    if(!swipe)return;
    const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
    if(Math.abs(dx)>Math.max(Math.abs(dy)*1.4,50)){const delta=dx<0?1:-1;changeCase(active+delta,delta)}
  });
  function swap(img,url){
    img.src=url;
    if(!reduce.matches)gsap.fromTo(img,{opacity:.52},{opacity:1,duration:.45,ease:speed.ease,overwrite:true});
  }
  const shots=all('[data-view]'),finishes=all('.finish button');
  shots.forEach((btn,i)=>btn.onclick=()=>{press(shots,i);swap($('#architecture'),'mint/strata-'+(i+1)+'.webp')});
  finishes.forEach((btn,i)=>btn.onclick=()=>{
    press(finishes,i);swap($('#phones'),'mint/pulse-'+i+'.webp');
    $('.pulse').style.background=['#ff5428','#929fb8','#ded4bc'][i];
  });

  // One short pin for five states. Navigation always uses native scrolling.
  const steps=all('[data-step]'),phases=all('.phase');
  let pin,phase=-1;
  function setPhase(i){
    if(i===phase)return;
    phase=i;
    phases.forEach((v,j)=>v.hidden=j!==i);press(steps,i);
    $('#phase-no').textContent='0'+(i+1)+' / 05';
    ticks.forEach((el,j)=>el.classList.toggle('lit',j<(i+1)*20));
    if(!model||posterOnly)$('img',rig).src=i>=3?'mint/unit0.webp?v=68':resting.get(rig);
    move(phases[i],{y:12,opacity:0},.42);
  }
  setPhase(0);
  steps.forEach((el,i)=>el.onclick=()=>{
    if(pin){
      window.scrollTo({top:pin.start+(pin.end-pin.start)*(i===4?.999:i===0?.001:i/4),behavior:'smooth'});
    }else{
      setPhase(i);gsap.to(state,{process:i/4,duration:reduce.matches?0:.72,onUpdate:wake,overwrite:'auto'});
    }
  });
  mm.add('(min-width: 1001px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)',()=>{
    pin=ScrollTrigger.create({
      trigger:'.rig',start:()=>'top top+='+header.offsetHeight,end:()=>'+='+innerHeight*1.28,
      pin:true,anticipatePin:1,invalidateOnRefresh:true,
      onUpdate:self=>{state.process=self.progress;setPhase(Math.round(self.progress*4));wake()}
    });
    return ()=>{pin=null};
  });
  mm.add('(prefers-reduced-motion: no-preference)',()=>{
    gsap.timeline({defaults:speed})
      .fromTo('#word span',{yPercent:44,clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 -12% 0)',yPercent:0,stagger:.034,clearProps:'transform,clipPath'})
      .fromTo('#hero-model',{opacity:0},{opacity:1,duration:.64},.06)
      .fromTo('.lead,.artifact',{y:15,opacity:0},{y:0,opacity:1,stagger:.06},.22);
    gsap.fromTo(state,{intro:1},{intro:0,duration:1.28,ease:'power4.out',onUpdate:wake});
    gsap.to('#hero-model',{yPercent:16,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
    gsap.to(state,{scroll:1,ease:'none',onUpdate:wake,scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.32}});
    gsap.fromTo('.reveal-line b',{opacity:.17},{opacity:1,stagger:.17,ease:'none',scrollTrigger:{trigger:'.principle',start:'top 78%',end:'58% 64%',scrub:.3}});
    gsap.from(ribs,{scaleY:.16,stagger:.027,scrollTrigger:{trigger:'.principle',start:'top 80%',end:'bottom 78%',scrub:.38}});
    gsap.fromTo('.product',{clipPath:'inset(0 8% 0 8%)'},{clipPath:'inset(0 0% 0 0%)',ease:'none',scrollTrigger:{trigger:'.product',start:'top 98%',end:'top 39%',scrub:.38}});
    gsap.fromTo('.fan',{rotation:-84,'--fold':.1},{rotation:12,'--fold':1,ease:'none',scrollTrigger:{trigger:'.final',start:'top 96%',end:'bottom bottom',scrub:.36}});
    gsap.from('.final h2',{yPercent:19,scrollTrigger:{trigger:'.final',start:'top 88%',end:'top 20%',scrub:.32}});
  });
  mm.add('(pointer:fine) and (prefers-reduced-motion:no-preference)',()=>{
    const ac=new AbortController();
    all('[data-pull]').forEach(el=>{
      el.addEventListener('pointermove',e=>{
        const r=el.getBoundingClientRect();
        gsap.to(el,{x:(e.clientX-r.left-r.width/2)*.11,y:(e.clientY-r.top-r.height/2)*.19,duration:.32,overwrite:true});
      },{signal:ac.signal});
      el.addEventListener('pointerleave',()=>gsap.to(el,{x:0,y:0,duration:.66,ease:'elastic.out(1,.6)',overwrite:true}),{signal:ac.signal});
    });
    return ()=>ac.abort();
  });
  document.documentElement.classList.remove('enter');
  listen(window,'pageshow',()=>{ScrollTrigger.refresh();chapter();wireMotion();wake()});
  listen(window,'pagehide',e=>{
    stop();gsap.ticker.remove(wireTick);
    if(e.persisted)return;
    controller.abort();observer.disconnect();size.disconnect();wireObs.disconnect();mm.revert();model?.dispose();
  });
})();
