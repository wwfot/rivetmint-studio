import * as T from './vendor/three.module.js';

// Both objects are modelled in local coordinates so moving the camera never
// changes the angle of the sun or requires a fresh shadow map.
const PI=Math.PI, turn=PI*2, clamp=T.MathUtils.clamp;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const surface=(color,metalness=0,roughness=.66)=>new T.MeshStandardMaterial({color,metalness,roughness});
function mesh(group,geometry,mat,x=0,y=0,z=0){
  const item=new T.Mesh(geometry,mat);
  item.position.set(x,y,z);
  item.castShadow=item.receiveShadow=true;
  group.add(item);
  return item;
}
function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function light(scene,x,y,z,power,color,shadow=false){
  const sun=new T.DirectionalLight(color,power);
  sun.position.set(x,y,z);
  scene.add(sun);
  if(shadow){
    sun.castShadow=true;
    sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.2,far:48});
    sun.shadow.bias=-.0003;
    sun.shadow.normalBias=.018;
  }
}
function island(scene){
  scene.add(new T.HemisphereLight(0xfffaff,0xacc5ff,1.66));
  light(scene,-8,14,5,2.4,0xffedcc,true);
  light(scene,3,6,-6,1.3,0xfff8d3);
  const rand=random(7419), pick=a=>a[Math.floor(rand()*a.length)];
  const cube=new T.BoxGeometry(), paint=surface(0xffffff);
  const blocks=[], droplets=[], steam=[], clouds=[];
  // A single instanced draw for the terrain, cottage, trees and ground cover.
  function block(x,y,z,w,h,d,color,angle=0){
    const o=new T.Object3D();
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=angle;o.updateMatrix();
    blocks.push([o.matrix,new T.Color(color)]);
  }
  const grass=[0x88bf27,0x7db42b,0x96c834,0x8bc52f,0x83ba2c],
        cliff=[0x72686c,0x837572,0x655b61,0x5c5356,0x686069],
        soil=[0xa3643c,0xa8592c,0x75422d,0x784127],
        river=[0x12b7dc,0x0998ce,0x06ace2,0x15d2eb],
        oak=0x5d321d,beam=0x794025,planks=0xc67c3c,trim=0x462437;
  for(let x=-4;x<=4;x++)for(let z=-3;z<=3;z++){
    const r=Math.hypot(x*.89,z*1.03);
    if(r>4.18+rand()*.45)continue;
    const wet=x===-2||(z===-3&&x===-1);
    const top=wet?-.11:0;
    const depth=Math.floor(3.9-r*.57+rand()*1.25);
    for(let i=0;i<depth;i++){
      const c=i?pick(cliff):pick(soil);
      block(x,top-.69-i,z,.999,1,.999,c);
      if(z>=2||Math.abs(x)>2){
        for(let j=0;j<4;j++){
          const dx=Math.floor(rand()*4)*.24-.36, h=top-.35-i-Math.floor(rand()*3)*.25;
          const v=i?pick(cliff):pick(soil);
          block(x+dx,h,z+.5,.245,.21,.014,v);
          block(x+.5,h,z+dx,.014,.21,.245,v);
        }
      }
    }
    block(x,top-.1,z,1,.21,1,wet?pick(river):pick(grass));
    for(let i=0;i<5;i++){
      const dx=Math.floor(rand()*5)/5-.4,dz=Math.floor(rand()*5)/5-.4;
      block(x+dx,top+.006,z+dz,.2,.012,.2,wet?pick(river):pick(grass));
    }
    if(!wet){
      for(let j=0;j<3;j++){
        const d=rand()*.28+.2;
        block(x+j*.33-.33,-d/2,z+.5,.334,d,.014,pick(grass));
        block(x+.5,-d/2,z+j*.33-.33,.014,d,.334,pick(grass));
      }
      if(z>=2&&x===1)block(x,.024,z,.96,.04,.99,pick([0xc29155,0xd4a15f]));
      else if((z>=2||Math.abs(x)>=3)&&rand()>.21){
        for(let j=0;j<5;j++){
          const h=.12+rand()*.31,dx=x+rand()*.72-.36,dz=z+rand()*.75-.37;
          block(dx,h/2,dz,.085,h,.085,pick([0x529422,0x589f2f,0x8dcd30]));
          if(rand()>.61)block(dx,h+.045,dz,.16,.15,.15,pick([0xffcb24,0xff5836,0xfff6cf,0xff6146]));
        }
      }
    }
  }
  // River, falling sheets of water, foam and a small timber bridge.
  for(let i=0;i<7;i++){
    const h=2.6+rand()*1.6;
    block(-2+(i-3)*.145,-.1-h/2,3.54,.15,h,.17,pick(river));
  }
  for(let i=0;i<25;i++){
    const size=.04+rand()*.112;
    const item=mesh(scene,cube,new T.MeshBasicMaterial({color:pick([0xafffff,0x57f8ff,0xffffff])}),-2+rand()*1.1-.55,0,3.7);
    item.castShadow=false;item.scale.set(size,size*1.55,size);
    droplets.push([item,rand()]);
  }
  for(let i=0;i<8;i++)block(-3.19+i*.34,.11,1.35,.302,.2,.96,pick([0xa56339,0xd08b4d,0xc58244]));
  for(const z of [.94,1.76]){
    block(-2,.47,z,2.7,.1,.1,planks);
    for(const x of [-3.23,-.76])block(x,.3,z,.16,.66,.16,oak);
  }
  // Alpine cottage, roof tiles, copper lamps and a stone chimney.
  const cream=0xffdca1,amber=0xffaf24,blue=[0x175589,0x175b90,0x1268a0,0x1974a6];
  block(1,1,-.28,3.55,2,2.85,cream);
  for(const x of [-.78,.44,1.56,2.78])for(const z of [1.15,-1.7])block(x,1,z,.17,2.22,.19,oak);
  for(const h of [.16,1.95])block(1,h,-.27,3.87,.23,3.13,beam);
  for(let j=0;j<5;j++)block(1,2.15+j*.32,-.28,3.45-j*.65,.36,2.84,cream);
  for(let i=0;i<6;i++)for(const dir of [-1,1]){
    let x=1+(i+.5)*.367*dir, y=3.96-i*.359;
    block(x,y-.145,-.27,.41,.42,3.92,trim);
    block(x,y-.06,1.695,.39,.39,.15,beam);
    for(let j=0;j<9;j++)block(x,y+.13,-2.05+j*.44,.415,.196,.443,pick(blue));
  }
  block(1,4.145,-.27,.4,.32,4.09,0x1683b8);
  block(1,2.81,1.18,.18,1.74,.19,oak);
  function windowAt(x,y,z,side=false){
    for(const [w,h,d,col] of [[.81,.94,.13,oak],[.61,.71,.18,amber],[.077,.75,.22,oak],[.63,.068,.23,oak]]){
      block(x,y,z,side?d:w,h,side?w:d,col);
    }
    block(x,y-.54,z,side?.38:1,.12,side?1:.38,planks);
  }
  for(const x of [-.14,2.15])windowAt(x,1.1,1.19);
  for(const z of [-1,.42])windowAt(2.79,1.12,z,true);
  windowAt(1,2.67,1.265);
  block(1,.79,1.24,.87,1.54,.14,beam);
  for(let i=0;i<4;i++)block(.7+i*.2,.79,1.325,.162,1.4,.035,planks);
  block(1.25,.78,1.395,.095,.105,.12,amber);
  block(1,.1,1.59,1.34,.2,.5,0xbfaa96);
  for(let j=0;j<5;j++)block(2.1,3+j*.34,-.99,.53,.349,.53,pick(cliff));
  block(2.1,4.62,-.99,.69,.19,.69,0x938987);
  for(let i=0;i<4;i++){
    const o=mesh(scene,cube,new T.MeshBasicMaterial({color:0xffffff,transparent:true}));
    o.castShadow=false;steam.push(o);
  }
  function pine(x,z,s){
    block(x,s*1.48,z,.34*s,2.95*s,.34*s,oak);
    for(let j=0;j<5;j++){
      const w=(2.18-j*.41)*s,h=(1.03+j*.6)*s;
      const c=[0x095347,0x0b7056,0x148257,0x289857,0x55af59][j];
      block(x,h,z,w,.73*s,w*.66,c);
      block(x,h,z,w*.67,.737*s,w,c);
      for(const dir of [-1,1])block(x+w*.32*dir,h-.19*s,z+w*.33,w*.23,.49*s,w*.22,c);
    }
  }
  pine(-3.1,-1.68,1.27);pine(-3.68,.22,.78);pine(-1.22,-2.39,.93);pine(3.45,-1.55,.97);pine(3.67,.59,.63);
  for(const [x,z] of [[-3.85,1.87],[-.65,2.52],[2.95,1.91],[3.77,-.7],[-2.9,-2.23]])for(let j=0;j<7;j++){
    const size=.36+rand()*.41;
    block(x+rand()-.5,size*.48+rand()*.48,z+rand()-.5,size,size,size,pick([0x4c9824,0x76ad20,0x88bd24,0x378032]));
  }
  const field=new T.InstancedMesh(cube,paint,blocks.length);
  blocks.forEach(([m,c],i)=>{field.setMatrixAt(i,m);field.setColorAt(i,c)});
  field.castShadow=field.receiveShadow=true;scene.add(field);
  for(const [x,y,z,s] of [[-7,1.55,-1,1.23],[4.9,3,-4,.97],[7.54,.92,-2,.54],[-5.8,-3.35,.9,.51],[6.3,-1.69,1,.69]]){
    const g=new T.Group();scene.add(g);g.position.set(x,y,z);g.scale.setScalar(s);
    for(let j=0;j<4;j++){
      const puff=mesh(g,cube,surface(0xfaffff),j*.7-.93,j===1?.26:0,rand()*.4);
      puff.scale.set(1.1,j===1?1.06:.58,1.24);puff.castShadow=false;
    }
    clouds.push([g,x]);
  }
  return time=>{
    droplets.forEach(([o,t])=>{const f=(t+time*.55)%1;o.position.y=-.12-4.9*f*f;o.visible=f<.976});
    steam.forEach((o,i)=>{
      const f=(i/4+time*.37)%1;
      o.position.set(2.1+f*f*1.19,4.87+f*1.79,-.99);
      o.scale.setScalar(.23+f*.42);o.material.opacity=.85*(1-f);
    });
    clouds.forEach(([g,x],i)=>g.position.x=x+Math.sin(time*.49+i)*.41);
  };
}

// A small studio lighting rig for brushed metal, generated locally.
function studioLight(){
  const c=document.createElement('canvas');c.width=512;c.height=256;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#484a54';ctx.fillRect(0,0,512,256);
  for(const [x,y,w,h,color] of [[0,0,512,110,'#fff6ee'],[0,146,512,80,'#f3d9ca'],[0,125,512,18,'#111531'],[82,0,61,225,'#ffffff'],[240,14,47,194,'#12182c'],[310,0,96,212,'#fff'],[158,80,31,143,'#ffb98a']]){
    ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  tex.mapping=T.EquirectangularReflectionMapping;
  return tex;
}
function emblem(scene){
  scene.environment=studioLight();
  scene.add(new T.HemisphereLight(0xfff9f2,0xffdbcd,1.04));
  light(scene,-6,9,7,2.1,0xfff9ea,true);
  light(scene,7,3,-7,2.35,0xffb875);
  const model=new T.Group();scene.add(model);
  model.rotation.z=.235;
  const shape=new T.Shape();
  const outline=[[0,0],[175,0],[226,51],[226,116],[177,165],[145,165],[240,256],[153,256],[60,165],[60,256],[0,256],[0,156],[50,106],[166,106],[166,59],[0,59]];
  const X=x=>(x-114)/31, Y=y=>(128-y)/31;
  outline.forEach(([x,y],i)=>i?shape.lineTo(X(x),Y(y)):shape.moveTo(X(x),Y(y)));
  shape.closePath();
  const hole=new T.Path();hole.absarc(X(69),Y(135),.654,0,turn,false);shape.holes.push(hole);
  const dark=surface(0x171922,.7,.25),metal=surface(0xe4eaff,1,.17),cobalt=surface(0x1346ef,.52,.24);
  const orange=surface(0xff5704,.44,.255),pearl=surface(0xfff5df,.34,.28);
  const stack=[];
  function layer(z,depth,mat,b,stretch){
    const group=new T.Group();model.add(group);
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelSegments:5,bevelThickness:b,bevelSize:b,curveSegments:26,steps:1});
    mesh(group,geo,mat,0,0,-depth/2);
    stack.push([group,z,stretch]);return group;
  }
  const back=layer(-1.07,.43,orange,.087,-1);
  layer(-.65,.152,dark,.034,-.65);
  layer(-.43,.075,metal,.02,-.48);
  layer(-.13,.32,pearl,.052,-.26);
  layer(.21,.16,dark,.04,.05);
  const face=layer(.77,.7,orange,.1,.79);
  function wheel(g,x,y,z,r,h,mat,n=48){
    const o=mesh(g,new T.CylinderGeometry(r,r,h,n),mat,x,y,z);o.rotation.x=PI/2;return o;
  }
  function ring(g,x,y,z,r,t,mat){
    return mesh(g,new T.TorusGeometry(r,t,10,64),mat,x,y,z);
  }
  function bar(g,x,y,z,w,h,d,m,a=0){
    const o=mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z);o.rotation.z=a;return o;
  }
  const x=X(69),y=Y(135);
  wheel(model,x,y,0,.515,3.8,metal);
  for(const [group,dir] of [[face,1],[back,-1]]){
    const z=dir*(dir===1?.49:.38);
    wheel(group,x,y,z,.724,.16,dark);
    ring(group,x,y,z+dir*.09,.645,.069,metal);
    wheel(group,x,y,z+dir*.18,.54,.27,cobalt);
    ring(group,x,y,z+dir*.301,.471,.055,cobalt);
    wheel(group,x,y,z+dir*.322,.438,.016,cobalt);
    for(let i=0;i<32;i++){
      const a=i/32*turn;
      bar(group,x+Math.sin(a)*.545,y+Math.cos(a)*.545,z+dir*.16,.033,.02,.165,cobalt,-a);
    }
    for(const [px,py] of [[17,17],[165,17],[207,65],[18,233],[186,237]]){
      const bx=X(px),by=Y(py);
      wheel(group,bx,by,z-.027*dir,.148,.056,dark);
      wheel(group,bx,by,z+.016*dir,.121,.052,metal);
      wheel(group,bx,by,z+.05*dir,.058,.013,dark,6);
      if(dir===1)wheel(model,bx,by,0,.092,4.07,metal,24);
    }
  }
  // An engraved scale running along the top bar.
  for(let i=0;i<25;i++){
    const h=i%5===0?.244:.113;
    bar(face,X(36)+i*.148,Y(8)-h/2,.454,.022,h,.012,dark);
  }
  for(let i=0;i<6;i++)bar(face,X(200)-i*.23,Y(101),.455,.101,.48,.015,dark,-.48);
  return (time,active)=>{
    const separation=.81+active*.95+Math.sin(time*1.12)*.11;
    for(const [group,z,k] of stack)group.position.z=z+k*separation;
    model.rotation.z=.23+Math.sin(time*.57)*.036;
  };
}

function mount(frame){
  const isIsland=frame.dataset.world==='island';
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!context)return;
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,80);
  const update=isIsland?island(scene):emblem(scene);
  let width=0,height=0,visible=false,raf=0,elapsed=0,previous=0;
  let idleUntil=0;
  let hover=0,activity=0,drag=null,spin=0,aim=0,pitch=0,rise=0,offset=0;
  function size(){
    const w=frame.clientWidth,h=frame.clientHeight;
    if(!w||!h||w===width&&h===height)return;
    width=w;height=h;
    const span=Math.max(isIsland?12.42:13.12,(isIsland?12:12.45)*h/w);
    camera.top=span/2;camera.bottom=-span/2;camera.right=span*w/h/2;camera.left=-camera.right;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65,1280/w));
    renderer.setSize(w,h,false);request();
  }
  const start=isIsland ? .59 : -.63;
  function draw(stamp){
    raf=0;
    if(!visible||document.hidden)return;
    const dt=Math.min(.05,(stamp-previous)/1000);
    if(!reduced.matches&&dt<((drag||hover) ? .016 : .032)){request();return}
    previous=stamp;
    const ease=reduced.matches?1:1-Math.exp(-dt*10);
    if(!reduced.matches)elapsed+=dt;
    activity+=(hover-activity)*ease;
    spin+=(aim-spin)*ease;pitch+=(rise-pitch)*ease;
    if(restore.contains(document.activeElement)&&Math.abs(offset)<.01)frame.focus({preventScroll:true});
    restore.hidden=Math.abs(offset)<.01&&Math.abs(rise)<.18;
    const angle=start+spin+Math.sin(elapsed*.54)*.085;
    const tilt=(isIsland?.385:.32)+pitch;
    const distance=Math.cos(tilt)*23;
    const y=(isIsland?.37:0)+Math.sin(elapsed*.95)*.11;
    camera.position.set(distance*Math.sin(angle),23*Math.sin(tilt)+y,distance*Math.cos(angle));
    camera.lookAt(0,y,0);
    update(elapsed,activity);
    if(!canvas.parentNode||(!isIsland&&(Math.abs(activity-hover)>.02||reduced.matches)))renderer.shadowMap.needsUpdate=true;
    renderer.render(scene,camera);
    if(!canvas.parentNode){frame.append(canvas);frame.classList.add('ready');frame.tabIndex=0;frame.setAttribute("aria-label",frame.getAttribute("aria-label")+(document.documentElement.lang==="ru"?". Поворот стрелками влево и вправо, сброс клавишей Home.":". Rotate with arrow keys. Press Home to reset."))}
    if(!reduced.matches && (stamp<idleUntil || drag || Math.abs(aim-spin)>.001 || Math.abs(hover-activity)>.002 || Math.abs(pitch-rise)>.001))request();
  }
  function request(){if(!raf&&visible)raf=requestAnimationFrame(draw)}
  function wake(){
    idleUntil=performance.now()+3900;
    request();
  }
  function reset(){
    offset=aim=rise=0;hover=0;wake();
  }
  frame.addEventListener('pointermove',e=>{
    if(drag){
      wake();
      aim=drag.angle-(e.clientX-drag.x)*turn/width;
      rise=clamp(drag.tilt+(e.clientY-drag.y)*.003,-.38,.67);
      request();
    }else if(!reduced.matches&&e.pointerType!=='touch'){
      const r=frame.getBoundingClientRect();
      aim=offset+((e.clientX-r.left)/width-.5)*.8;
      rise=((e.clientY-r.top)/height-.5)*.29;hover=1;wake();
    }
  });
  frame.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,angle:spin,tilt:pitch};
    frame.setPointerCapture(e.pointerId);hover=1;
    frame.classList.add('turning');request();
  });
  frame.addEventListener('lostpointercapture',()=>{
    if(!drag)return;drag=null;offset=aim;frame.classList.remove('turning');hover=0;request();
  });
  frame.addEventListener('pointerleave',()=>{if(!drag){hover=0;aim=offset;rise=0;request()}});
  frame.addEventListener('keydown',e=>{
    if(e.key==='Home'||e.key==='Enter'||e.key===' '){e.preventDefault();reset()}
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();offset=aim+=e.key==='ArrowRight' ? .36 : -.36;wake();
    }
  });
  const restore=document.createElement('button');
  restore.className='restore-angle';
  restore.setAttribute('aria-label',document.documentElement.lang==='ru'?'Вернуть исходный ракурс':'Reset view');
  restore.textContent='↺';
  restore.addEventListener('pointerdown',e=>e.stopPropagation());
  restore.addEventListener('pointermove',e=>e.stopPropagation());
  restore.addEventListener('keydown',e=>e.stopPropagation());
  restore.onclick=reset;frame.append(restore);restore.hidden=true;
  frame.addEventListener('dblclick',reset);
  frame.addEventListener('pointercancel',()=>{aim=offset;rise=0;hover=0;request()});
  canvas.addEventListener('webglcontextlost',()=>frame.classList.remove('ready'));
  canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;frame.classList.add('ready');request()});
  new ResizeObserver(size).observe(frame);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(frame);
  document.addEventListener('visibilitychange',request);reduced.addEventListener('change',request);
  size();
}
for(const frame of document.querySelectorAll('[data-world]')){
  try{if(!navigator.connection?.saveData)mount(frame)}catch{ /* The poster and all links work without WebGL. */ }
}
