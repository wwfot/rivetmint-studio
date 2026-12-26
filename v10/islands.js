import * as T from '../vendor/three.module.js'

// A small set of construction primitives. Each island is a single instanced draw.
export function island(mode) {
 const studio=mode==='studio', game=mode==='mc', city=mode==='biz'
 let seed=3291
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const pick=a=>a[Math.floor(rand()*a.length)]
 const blocks=[]
 const box=(x,y,z,w,h,d,c)=>blocks.push([x,y,z,w,h,d,c])
 const cliff=['#455573','#596c86','#8092a7','#748496','#394e71','#495d78']
 const meadow=['#77b643','#84b448','#6aa244','#97c754','#83ad42']
 const birch=city?['#ec7936','#ffb74c','#f4972e','#ee5625']:['#8db931','#d6d94f','#aaca42','#539b4d']
 const pool=['#2baae6','#35cdf0','#2bc4ff','#67d8fd']
 const width=city?12:10
 const channel=(x,z)=>z>=30 && Math.abs(x+25+Math.sin(z/16)*8)<16
 // Local ground is y=0. Below the turf, fractured rock narrows to suspended shards.
 for(let i=-13;i<=13;i++)for(let j=-10;j<=10;j++){
  const x=i*width,z=j*width, f=(x/135)**2+(z/105)**2
  if(city?(i < -9||i>9||Math.abs(j)>7):f>1.02+rand()*.16)continue
  const wet=!city&&channel(x,z)
  const h=city?20+(Math.min(9-Math.abs(i),7-Math.abs(j)))*5+rand()*12:16+54*(1-f)+rand()*28
  const lift=city||wet||f<.45?0:Math.floor(rand()*2.2)*4
  const y=wet?-1:lift
  const w=width+.04
  box(x,y-h/2-4,z,w,h,w,city?pick(['#b9ccdb','#b6cadd','#d9e3eb']):pick(cliff))
  box(x,y-5,z,w,5,w,city?'#8799ae':'#875531')
  box(x,y-1.6,z,w,3.3,w,city?'#e7e5df':wet?pick(pool):pick(meadow))
  if(wet && ((x/135)**2+((z+10)/105)**2>1.03)){
   for(let s=-1;s<2;s++){
    const len=36+rand()*34
    box(x+3.4*s,y-len/2,z+5.5,3.45,len,3,pick(pool))
    box(x+3.4*s,y-len-rand()*12,z+6,2,rand()*6+2,2,'#83deff')
   }
  }else if(!city&&f>.4&&rand()<.46){
   box(x,y+1,z,3,4,3,pick(['#f8e561','#c3db49','#69a02a','#fff2bc','#e97841']))
  }
  if(!city&&f>.9&&rand()<.22)box(x,y-h-15,z,5,6,6,pick(cliff))
 }
 function fir(x,z,h){
  box(x,h*.24,z,4,h*.6,4,'#532e1c')
  const shades=pick([['#063a39','#06574d','#097048','#409343','#77ae3b'],['#153f4d','#0b5561','#136b65','#26826a','#4e9e7b']])
  for(let i=0;i<5;i++){
   const w=h*(.41-i*.067)
   const k=h*(.3+i*.14)
   box(x,k,z,w,.16*h,w*.58,shades[i]);box(x,k,z,.61*w,.163*h,w,shades[i])
   if(i<4)box(x,k+.087*h,z,w*.76,h*.04,w*.71,shades[i+1])
  }
 }
 function tree(x,z,h){
  box(x,h*.37,z,3,h*.75,3,'#7f4b39')
  for(let i=0;i<28;i++){
   let size=h*(.18+rand()*.18)
   box(x+(rand()-.5)*h*.48,h*(.58+rand()*.42),z+(rand()-.5)*h*.4,size,size,size,pick(birch))
  }
 }
 if(!city){
  ;[[-106,-12,56],[-92,-47,74],[98,-43,84],[107,-12,51],[102,19,40],[81,49,26],[-102,32,34],[-81,58,25],[-61,70,19],[58,-70,66]].forEach(args=>fir(...args))
  tree(-66,44,27);tree(61,62,18)
  for(let i=0;i<24;i++)box(rand()*126-66,1,25+rand()*42,rand()*9+4,2,rand()*6+4,pick(['#d3c092','#bca17c','#cec8a7']))
  if(studio){
   fir(-120,2,41);fir(76,29,44);fir(-72,-40,95);fir(-48,-65,82)
   for(let j=0;j<3;j++)for(let i=0;i<10;i++)box(-58+i*6,7,48+j*4,5.8,2,4.1,'#a46736')
   for(let x of [-55,-5]) for(let z of [48,57])box(x,6,z,3,16,3,'#714830')
  }
 }
 if(game){
  const stone=()=>pick(['#d2dee6','#c8d6e5','#f6f1db','#a2bad3','#eef2ed'])
  const roof=['#153665','#215099','#2a71b9','#298fd0','#56cce8']
  function flag(x,z,k){
   box(x,k+8,z,1.8,28,1.8,'#392c31');box(x,k+23,z,3,3,3,'#ffc237')
   for(let i=0;i<7;i++)box(x+i*3+2,k+16+Math.sin(i),z+Math.cos(i)*2,3.2,10-i*.65,2,i%3?'#fb4530':'#b41420')
  }
  function tower(x,z,w,h){
   box(x,h/2,z,w,h,w,stone())
   for(let k=7;k<h-12;k+=20){
    for(let i of [-1,1]){
     box(x+w*.5*i,k+5,z,1,10,4,'#293d5d');box(x,k+5,z+w*.5*i,4,10,1,'#223652')
     box(x+w*.45*i,k+4,z+w*.45,4,19,5,stone())
    }
   }
   for(let i=0;i<3;i++)box(x,h+i*3,z,w+3*i,4,w+3*i,i===1?'#7589ac':stone())
   for(let i=-1;i<=1;i++){
    box(x+i*w*.25,h-7,z+w*.5,4,9,2,'#192943')
    box(x+w*.5,h-7,z+i*w*.25,2,9,4,'#192943')
    box(x+i*w*.25,h-11,z+w*.5+1,5,1.5,2,'#bd8a43')
   }
   for(let i=0;i<11;i++){
    const a=1-i/11,d=(w+12)*a**1.48+3
    box(x,h+11+i*5,z,d,5.3,d,roof[Math.round(i*.4)])
   }
   flag(x,z,h+61)
  }
  tower(-24,-31,47,105);tower(32,-39,36,82);tower(-63,-19,32,66)
  box(0,27,0,92,54,46,'#acb8bf')
  for(let i=0;i<7;i++)box(0,53+4*i,0,99-4*i,4.5,57-8*i,roof[Math.floor(i*.63)])
  for(let i=-7;i<=7;i++){
   const opening=Math.abs(i)<2?27-Math.abs(i)*6:0
   box(8*i,opening+(36-opening)/2,32,8,36-opening,10,stone())
   if(i%2===0)box(i*8,39,32,7,7,10,stone())
  }
  for(const sign of [-1,1]){
   tower(sign*53,28,28,49)
   box(sign*23,26,38,7,16,2,'#dc2838');box(sign*23,27,39,3,4,1,'#ffd678')
   box(sign*13,13,38,3,27,3,'#715443')
  }
  box(0,13,26,23,26,4,'#523321')
  for(let i=-3;i<=3;i++){
   box(i*3,9,28,2.6,18,2,i%2?'#76442e':'#8a5942')
   box(8*i,35,38,7,2,2,'#716146')
  }
  for(const z of [-1,1]){
   box(z*42,20,45,5,35,2,'#173555')
   box(z*64,20,45,5,35,2,'#173555')
   for(let k=0;k<4;k++)box(z*53,43-2*k,46,16-4*k,3,2,'#9b7955')
   box(z*53,21,46,11,28,2,'#c1262b')
   box(z*53,22,47,3,14,2,'#ffc251')
   box(z*53,22,47,8,4,2,'#ffc251')
  }
  for(let i=0;i<8;i++)box(0,2,38+i*5,26,3,5,'#c7bfad')
 }
 if(city){
  const wall='#f6f1e7',glass='#1a3e52',warm='#b65d34',ink='#192e3d'
  function level(x,z,y,w,d,h,bars){
   box(x,y,z,w+8,4,d+9,wall)
   box(x,y+h/2,z,w-8,h,d-10,glass)
   for(let i=0;i<Math.floor(w/9);i++){
    const u=x-w/2+5+i*9
    box(u,y+h/2,z+d/2-5,1.2,h,2,ink)
    if(i<bars)box(u+4,y+h/2,z+d/2-5,7.8,h-4,1,pick(['#46869e','#284e67','#5a8aa0','#2d576d']))
    else for(let j=0;j<3;j++)box(u+3*j,y+h/2,z+d/2,1.7,h,4,warm)
   }
   for(let k=0;k<d-12;k+=7)box(x+w/2-3,y+h/2,z-d/2+7+k,2,h,1,ink)
   box(x-w/2+2,y+h/2,z,7,h,d,wall)
   box(x,y+h,z,w+9,5,d+10,wall)
   box(x,y+h+3,z,w-4,1,d-4,'#b7b3b0')
  }
  level(0,-14,2,164,92,34,11)
  level(19,-22,38,143,80,31,9)
  level(-17,-31,71,125,62,31,5)
  level(-33,-39,104,75,44,25,5)
  for(let i=0;i<27;i++)box(-80+5*i,80,16,2,14,2,'#b3c5ca')
  box(-15,87,16,134,1.5,2,ink)
  for(let i=0;i<15;i++)box(18+5*i,90,-32,2.4,2.4,52,'#b57045')
  for(let x of [18,88])box(x,81,-7,2,20,2,ink)
  box(37,1,58,114,2,41,'#41647d')
  for(let i=0;i<18;i++)box(-16+6.2*i,2,58,6.2,1,37,pick(pool))
  for(let i=0;i<6;i++)box(-57,i,76-i*6,32,2,6,'#dcd7d0')
  for(let [x,z,h] of [[-98,12,53],[-80,53,24],[98,23,46],[90,66,21],[100,-53,51],[-94,-55,74]])tree(x,z,h)
  for(let i=0;i<4;i++){
   box(-3+i*11,5,32,8,4,14,'#ebe3ce')
   box(-3+i*11,9,28,8,5,4,'#f3c47c')
  }
  for(let i=0;i<7;i++)box(100,3,9*i-50,18,7,8,pick(['#e7582d','#df9334','#e9b847']))
  for(let i=0;i<16;i++)box(-90,6,-65+6*i,15,12+rand()*6,6,pick(['#4d6745','#5f7c40','#7b912f']))
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.88,envMapIntensity:.22}),blocks.length)
 const tmp=new T.Matrix4(),color=new T.Color()
 blocks.forEach(([x,y,z,w,h,d,c],i)=>{
  mesh.setMatrixAt(i,tmp.makeScale(w,h,d).setPosition(x,y,z))
  mesh.setColorAt(i,color.set(c))
 })
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
