// Rivet valley. Units are blocks, with Y pointing up and the creek flowing along +Z.
import {Scene, OrthographicCamera, WebGLRenderer, BoxGeometry, ShaderMaterial,
  InstancedMesh, InstancedBufferAttribute, Matrix4} from '../vendor/three.module.js?v=62';

function landscape(){
  let seed=127;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(rand()*a.length)];
  const blocks=[], rotor=[];
  function box(x,y,z,w,h,d,color,kind=0){
    blocks.push({x,y,z,w,h,d,color,kind});
  }
  const grass=[0x92c946,0x83bd40,0x8dbf3b,0xacca4b,0x76b340],rock=[0x9396a4,0x818497,0x706f82,0x9898a5],earth=[0xa16946,0x94613c,0x704638];
  const timber=0x61392d, oak=0xaa6435,beam=0x402832,cream=0xffdda1,plaster=0xffefcb, lake=0x38bbed;
  function pine(x,y,z,s){
    box(x,y+2*s,z,.68*s,4*s,.68*s,timber);
    for(let i=0;i<5;i++){
      const r=[2.6,2.1,1.8,1.26,.62][i]*s;
      const col=[0x1b5b4b,0x21734a,0x31854e,0x449a50,0x72ae51][i];
      const cy=y+(2.6+i*1.35)*s;
      box(x,cy,z,r*1.18,1.59*s,r*2,col);
      box(x,cy+.03,z,r*2,1.54*s,r*1.19,col);
      if(i<4) for(const side of [-1,1]){
        box(x+side*.65*r,cy+.18*s,z+r*.57,r*.48,1.05*s,r*.44,col);
        box(x+side*.65*r,cy-.24*s,z-r*.57,r*.48,s,r*.44,col);
      }
    }
  }
  // Hazy ridges, separate from the playable-scale foreground.
  for(let ridge=0;ridge<2;ridge++){
    for(let i=-45;i<24;i++){
      const x=i*1.5,z=-30+ridge*10+Math.floor(rand()*3);
      const h=Math.round(6+3*Math.sin(i*.42)+3*Math.cos(i*.25)+rand()*3)-ridge*2;
      box(x,h/2-6,z,1.51,h+12,5,ridge?0x699fa6:0x9ac4da,2);
      if(rand()<.24) pine(x,h,z,.48+rand()*.45);
    }
  }
  for(const [x,y,z] of [[-30,15,-18],[-18,19,-22],[14,16,-14],[-40,11,-10],[3,15,-25]]){
    box(x,y,z,8,.78,3,0xffffff,3);box(x+1,y+.75,z-1,4,1.1,3,0xffffff,3);
  }
  function height(x,z){
    if(x>=-3&&x<=9&&z<=5&&z>=-7)return 2;
    const base=2+Math.floor(1.6*Math.sin(x*.29)+.85*Math.cos(z*.45));
    return base+Math.max(0,Math.floor((-z-4)/2))+Math.max(0,Math.min(7,Math.floor((Math.abs(x)-14)/3)));
  }
  function brink(x){return 9+Math.round(1.4*Math.cos(x*.69)+1.2*Math.sin(x*.28))}
  const flowers=[0xff512b,0xffd747,0xfff9cd,0xff7638];
  for(let x=-54;x<=60;x++)for(let z=-14;z<=brink(x);z++){
    const stream=x>=-10&&x<=-6, h=stream?1:height(x,z);
    box(x,h-.24,z,1,.48,1,stream?pick([lake,0x4ad8f2,0x279cdb]):pick(grass),stream?1:0);
    if(stream&&z===brink(x)){
      box(x,-7,z+.5,1,16,1,pick([0x3cafe8,0x7eeafa,0x42c7f5]),1);
      box(x,1.02,z+.52,1,.15,1,0xc0fbff,1);
      for(let j=0;j<4;j++)box(x+rand()-.5,-rand()*6,z+1+rand()*.5,.17,.48,.17,0xe5ffff,1);
    }
    const edge=z>=brink(x)-3;
    if(edge){
      box(x,h-1.28,z,1,1.6,1,pick(earth));
      for(let k=0;k<8;k++)box(x,h-3-k*2,z,1,2,1,pick(rock));
    }else box(x,h-3.48,z,1,6,1,pick(earth));
    if(stream||z< -8||(Math.abs(x-3)<6&&z<5))continue;
    if(rand()<.21){
      const size=.27+rand()*.48;
      box(x,h+size/2,z,.17,size,.16,0x4d9228);
      if(rand()<.55)box(x,h+size,z,.37,.31,.33,pick(flowers));
    }
  }
  for(const [x,z,s] of [[-44,-2,1.35],[-39,4,1.1],[-33,3,1.25],[-29,6,.83],[-27,3,1.4],[-23,0,1.9],[-21,5,1.25],[-18,-6,2],[-15,-3,1.45],[-14,5,1],[-12,-5,.93],[-3,-7,1.43],[10,-5,1.32],[13,-6,1.9],[16,5,1.9],[12,7,1.2],[20,3,1.55],[22,-7,1.95],[26,1,2.3],[30,6,2.1],[33,7,1.45],[39,4,1.42],[43,6,.88],[47,0,1.05]])pine(x,height(x,z),z,s);
  // Footbridge with timber rails and lanterns.
  for(let x=-13;x<=-3;x++){
    const y=2.35+Math.min(1,.34*(5-Math.abs(x+8)));
    box(x,y,3,.97,.45,3,rand()>.5?oak:0xce8241);
    for(const z of [1.65,4.35]){
      box(x,y+1.6,z,1.1,.24,.25,timber);
      if(x%2)box(x,y+.9,z,.32,1.9,.32,timber);
    }
  }
  // Stone plinth, oak framing, tiled roof and dormers.
  for(let x=-1;x<=7;x++)for(let z=-6;z<=2;z++){
    if(x>-1&&x<7&&z>-6&&z<2)continue;
    for(let y=2.5;y<6;y++)box(x,y,z,1,1,1,pick(rock));
  }
  for(const x of [-1,7])for(const z of [-6,2])box(x,9.5,z,1,15,1,timber);
  for(let i=0;i<3;i++){
    const y=6+i*4;
    box(3,y,-2,9.65,.6,9.65,timber);
    box(3,y+1.9,-2,8.48,3.8,8.48,i===0?cream:plaster);
    for(const a of [-1,1]){
      box(3+a*2,y+2,2.3,.41,4,.34,oak);
      box(7.25,y+2,-2+a*2,.4,4,.41,oak);
    }
    for(const x of [0.6,5.4]){
      box(x,y+2,2.4,1.29,2.45,.32,beam);
      box(x,y+2,2.59,.78,1.92,.1,0xffb134,3);
      box(x,y+2,2.7,.85,.22,.14,timber);
      box(x,y+.8,2.64,1.6,.24,.8,oak);
    }
    for(const z of [-4,0]){
      box(7.37,y+2,z,.27,2.3,1.47,timber);
      box(7.53,y+2,z,.1,1.8,.93,0xffbd42,3);
      box(7.68,y+2,z,.23,.21,1.1,timber);
    }
  }
  for(let i=0;i<7;i++){
    const w=13-i*2;
    box(3,18+i*.9,-2,w,1,w,i===0?0x184572:pick([0x307abc,0x438ed6,0x377bb5]));
    box(3,17.64+i*.9,-2,w+.2,.22,w+.2,0x223751);
  }
  box(3,25,-2,.28,4,.26,timber);
  box(4.5,26.35,-2,3,1.65,.24,0xff543e);
  box(6.6,26,-2,1.3,1.6,.24,0xe33c2c);
  box(3,4,2.52,2.5,4,.4,beam);
  box(3,3.8,2.78,1.8,3.6,.28,oak);
  box(3,6.45,3.4,4.8,.54,2.7,0x345f89);
  for(const x of [1,5]){
    box(x,4.2,4.38,.36,4.36,.41,timber);
    box(x,5.25,4.8,.56,.78,.54,0xffb32d,3);
  }
  box(3,14,3.6,1.58,1.58,4.7,timber);
  box(3,14,6,1,1,.55,0xf6b74e);
  // Each sail is made from separate slats and cloth panels.
  for(let arm=0;arm<4;arm++){
    const part=(x,y,z,w,h,d,color)=>rotor.push({x,y,z,w,h,d,color,arm,kind:0});
    part(0,5,0,.52,10.4,.51,timber);
    part(1.48,6.8,-.12,2.65,6.9,.28,0xfff4cd);
    part(1.48,9.72,.05,2.67,.88,.26,0xfa6242);
    part(2.84,6.7,.09,.27,7.12,.35,oak);
    for(let j=0;j<5;j++)part(1.46,3.32+1.72*j,.19,2.95,.18,.19,timber);
  }
  // Sample the height field towards the sun once, never during pointer movement.
  const tops=new Float32Array(128*128).fill(-20);
  const cell=(x,z)=>Math.round(x)+64+128*(Math.round(z)+64);
  for(const {x,y,z,w,h,d,kind} of blocks){
    if(kind===3)continue;
    for(let i=Math.ceil(x-w/2);i<=x+w/2;i++)for(let j=Math.ceil(z-d/2);j<=z+d/2;j++){
      const index=cell(i,j);
      tops[index]=Math.max(tops[index],y+h/2);
    }
  }
  for(const part of blocks){
    const {x,y,z,w,h,kind}=part;
    if(kind||w>1||y>6)continue;
    for(let i=1;i<=16;i++){
      if(tops[cell(x-i*.72,z+i*.52)]>y+h/2+i+.35){
        part.kind=4;break;
      }
    }
  }
  return {blocks,rotor};
}
const vertexShader=`
attribute vec4 tint;
varying vec4 paint;
varying vec3 world,face;
void main(){
  paint=tint;
  face=normalize(mat3(modelMatrix)*normal);
  vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
  world=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
}`;
const fragmentShader=`
varying vec4 paint;
varying vec3 world,face;
float noise(vec3 p){
  p=fract(p*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
void main(){
  float light=dot(face,normalize(vec3(-.72,1.,.52)));
  vec3 c=paint.rgb;
  vec3 pixel=floor(world*4.+.01);
  float grain=(noise(pixel)-.5)*.11+(noise(floor(world+.03))-.5)*.055;
  vec3 shade=mix(vec3(.53,.61,.78),vec3(1.12,1.08,1.01),smoothstep(-.5,.75,light));
  c=c*shade+grain;
  if(paint.a==1.)c=paint.rgb+grain+step(.86,noise(floor(pixel*vec3(1.,.22,1.))))*.14;
  if(paint.a==3.)c=paint.rgb;
  if(paint.a==4.)c*=vec3(.76,.81,.9);
  float haze=smoothstep(8.,34.,-world.z)*.76;
  c=mix(c,vec3(.76,.9,1.),haze);
  gl_FragColor=vec4(c,1.);
}`;
export function valley(){
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!context)throw new Error('WebGL 2 unavailable');
  const renderer=new WebGLRenderer({canvas,context,alpha:true});
  const scene=new Scene(),cam=new OrthographicCamera(-36,36,19,-19,.1,220);
  const material=new ShaderMaterial({vertexShader,fragmentShader});
  function assemble(parts){
    const geometry=new BoxGeometry(1,1,1),mesh=new InstancedMesh(geometry,material,parts.length);
    const colors=[];
    parts.forEach(({x,y,z,w,h,d,color,kind,arm},i)=>{
      const m=new Matrix4().makeScale(w,h,d).setPosition(x,y,z);
      if(arm)m.premultiply(new Matrix4().makeRotationZ(arm*Math.PI/2));
      mesh.setMatrixAt(i,m);
      colors.push((color>>16)/255,(color>>8&255)/255,(color&255)/255,kind);
    });
    geometry.setAttribute('tint',new InstancedBufferAttribute(new Float32Array(colors),4));
    scene.add(mesh);return mesh;
  }
  const {blocks,rotor}=landscape(),terrain=assemble(blocks),sails=assemble(rotor);
  sails.position.set(3,14,5.46);
  let w=0,h=0;
  function paint(width,height,{a=0,b=0}={}){
    if(!width||!height)return;
    if(w!==width||h!==height){
      w=width;h=height;
      const scale=Math.min(2,devicePixelRatio,1800/w,1280/h);
      renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);
      const half=Math.max(18.9,21*h/w);
      cam.top=half;cam.bottom=-half;cam.right=half*w/h;cam.left=-cam.right;
      cam.updateProjectionMatrix();
    }
    const yaw=.42+b*.25;
    cam.position.set(84*Math.sin(yaw),36-a*21,84*Math.cos(yaw));
    cam.lookAt(0,9.5,0);
    sails.rotation.z=-.58-b*2.7;
    renderer.render(scene,cam);
  }
  return {canvas,paint,dispose(){
    for(const mesh of [terrain,sails]){mesh.dispose();mesh.geometry.dispose()}
    material.dispose();renderer.dispose();canvas.remove();
  }};
}
