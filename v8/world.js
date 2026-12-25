// Orthographic voxel renderer. All coordinates and materials are built here.
export function makeWorld(canvas,mini) {
 const ctx=canvas.getContext('2d')
 const vox=new Map(), tintCache=new Map()
 const idx=(x,y,z)=>x+z*96+y*9216
 const hash=(x,z,y=0)=>Math.abs(Math.sin(x*543.233+41*z+31*y)*83.839)%1
 const sample=(a,x,z,y=0)=>a[Math.floor(a.length*hash(x,z,y))]
 function put(x,y,z,c){vox.set(idx(x,y,z),{x,y,z,c})}
 function box(x,y,z,w,h,d,c){
  for(let i=x;i<x+w;i++)for(let k=z;k<z+d;k++)for(let j=y;j<y+h;j++)put(i,j,k,Array.isArray(c)?sample(c,i,k,j):c)
 }
 const rock=['#aaa8a1','#b6b6ad','#9f9e96','#c4c6bc'], earth=['#855337','#996136','#ad7541'], white='#fff7e6', oak='#8f592d', dark='#4d3529', glass='#ffdd75'
 const grass=['#93bc42','#9dc949','#97c248','#a7d656','#89ba43'],water=['#44bbff','#36a0ea','#40b6ef','#67cdff']
 const pine=['#19634f','#298461','#32825c','#458e54']
 const lime=['#9abc48','#5da046','#7daa36','#bdd65a']
 function tree(x,z,size,hue=pine){
  box(x,1,z,1,size,1,dark)
  for(let j=0;j<size-1;j++){
   const r=hue===pine?Math.max(0,Math.floor((size-j)/3.3)):j===size-2?1:2
   for(let i=-r;i<=r;i++)for(let k=-r;k<=r;k++)if(i*i+k*k<=r*r+1)put(x+i,3+j,z+k,sample(hue,i+x,k+z,j))
  }
 }
 function turret(x,z,h,accent){
  box(x-2,1,z-2,5,h,5,rock);box(x-3,h,z-3,7,1,7,rock)
  for(let i=-3;i<=3;i+=2)for(const d of [-3,3]){put(x+i,h+1,z+d,white);put(x+d,h+1,z+i,white)}
  for(const d of [-2,2])for(let i=3;i<h-1;i+=3){put(x+d,i,z,glass);put(x,i,z+d,glass)}
  box(x,h+1,z,1,5,1,oak);box(x+1,h+4,z,3,2,1,accent)
 }
 function house(x,z,roof){
  box(x-4,1,z-3,9,5,7,'#f1deb2')
  for(let i=-4;i<=4;i+=4)for(let k=-3;k<=3;k+=3)box(x+i,1,z+k,1,5,1,dark)
  for(const d of [-1,1]){
   box(x+d*2,2,z-3,1,2,7,glass)
   box(x+4*d,2,z-2,1,2,5,glass);box(x+4*d,2,z,1,2,1,dark)
   box(x-4,4,z+d*3,9,1,1,oak)
   box(x,1,z+d*3,1,3,1,oak)
  }
  for(let j=0;j<=5;j++){
   if(j<5)box(x-4+j,5+j,z-3,9-2*j,1,7,j===2?glass:oak)
   for(const d of [-1,1]){
    box(x+d*(5-j),5+j,z-4,1,1,9,roof)
    put(x+d*(5-j),5+j,z+4,dark);put(x+d*(5-j),5+j,z-4,dark)
   }
  }
  box(x+3,6,z-2,2,5,2,rock);box(x+3,11,z-2,2,1,2,'#645455')
  put(x+3,13,z-2,'#eff9ff');box(x+4,15,z-2,2,1,1,'#fafcff')
 }
 function stream(x){return 5+Math.round(Math.sin(x/4))}
 function server(s){
  const hot=s.mode===1, snow=s.mode===3
  const accent=[['#2776d2','#935bbb','#22755f','#db6916','#5b7286'][s.core],'#b63d38','#7347c4','#0695ac','#c37218'][s.mode]
  for(let x=-15;x<=15;x++)for(let z=-12;z<=12;z++){
   const r=(x/16)**2+(z/13)**2
   if(r>1.16+hash(x,z)*.12)continue
   const bottom=-Math.floor(4+hash(x,z)*1.6+Math.max(0,1-r)*3)
   const river=Math.abs(z-stream(x))<=1
   for(let j=bottom;j<0;j++)put(x,j,z,sample(j< -2?rock:earth,x,z,j))
   put(x,0,z,river?sample(water,x,z):Math.abs(x+1)<2?sample(earth,x,z):snow?'#f8faff':sample(grass,x,z))
   if(river&&x>=14)for(let j=-1;j>=-8;j--)put(x,j,z,sample(water,x,z,j))
   if(!river&&Math.abs(x)>3&&hash(x,z)>.94)put(x,1,z,sample(['#699e32','#ffd54d','#fda166','#ffe9b0'],x,z))
  }
  for(let z=stream(-1)-2;z<=stream(-1)+2;z++){
   box(-3,1,z,5,1,1,oak)
   put(-3,2,z,dark);put(1,2,z,dark)
  }
  house(-1,-3,[accent,accent,hot?'#e78248':'#376699'])
  tree(-9,-7,8);tree(4,-9,6);tree(-12,0,6);tree(6,9,5,lime)
  if(s.players>0||s.mechanics.length)turret(9,-3,8+s.players,accent)
  else {tree(8,-3,8);tree(11,0,6);tree(10,-6,5)}
  if(s.players>1||s.mode===2)turret(-8,8,7,accent)
  else tree(-8,8,6,lime)
  if(s.mechanics.length>1||s.extra.includes('builds')){
   box(4,1,1,6,1,2,oak)
   for(let j=4;j<10;j++){put(j,4,0,dark);box(j,4,1,1,1,3,j%2?white:'#f07441')}
   for(const x of [4,9])box(x,2,1,1,3,1,oak)
  }
  if(s.extra.some(id=>['models','textures','terrain'].includes(id))){
   box(1,1,10,3,2,3,rock);put(2,4,11,'#1cc5ef');box(1,5,10,3,1,3,'#40dfff');put(2,6,11,'#80f7ff')
  }
  if(s.extra.some(id=>['web','forums','bots','launchers'].includes(id)))turret(-7,-3,10,accent)
  if(s.extra.includes('infra')||s.extra.includes('db')||s.extra.includes('proxy'))turret(2,-9,12,'#ffc237')
  if(s.platform!==0){box(-1,11,-3,1,4,1,dark);box(0,13,-3,3,2,1,s.platform===1?'#5fdabc':'#ffb32f')}
 }
 function store(s){
  const accent=['#e5662c','#315ac2','#d98084','#edb540','#169f94','#633dc6','#3076ce','#415972'][s.sector]
  const stone=['#e0dece','#dadacb','#e2e1d7','#ebeadc']
  box(-15,-3,-12,31,3,25,'#aba597')
  box(-15,0,-12,31,1,25,stone)
  box(-15,0,7,31,1,6,'#5e6572')
  for(let x=-14;x<=14;x+=5)box(x,0,10,3,1,1,'#f5e8a1')
  for(let z=7;z<=12;z+=2)box(7,0,z,4,1,1,white)
  for(let z=-11;z<6;z+=5)tree(-13,z,6,lime)
  const windows=['#85b9d1','#96d7ed','#bbecff','#5389b5']
  function building(x,z,w,d,h,color){
   box(x,1,z,w,h,d,color)
   for(let i=0;i<w;i++)for(let k=0;k<d;k++)if((i===0||k===0||i===w-1||k===d-1)&&(i+k)%4!==0)
    for(let y=2;y<h;y++)if(y%5!==0)put(x+i,y,z+k,sample(windows,x+i,z+k,y))
   box(x-1,h,z-1,w+2,1,d+2,white)
   box(x+1,h+1,z+1,w-2,1,d-2,'#778796')
  }
  building(-8,-9,13,11,6,accent)
  building(-8,-9,8,7,10,'#b57349')
  for(let x=-8;x<5;x++)box(x,5,2,1,1,2,x%2?white:accent)
  box(-3,1,2,3,4,1,'#674438')
  if(s.sector===4){
   box(-5,11,-6,2,6,1,'#11b895');box(-7,13,-6,6,2,1,'#11b895')
  }else if(s.sector===0){
   for(const x of [-7,3]){box(x,1,5,1,3,1,dark);box(x-1,4,4,3,1,3,accent);put(x,5,5,white)}
  }else{
   box(-5,11,-5,2,4,1,'#3d5261');box(-3,13,-5,4,2,1,accent)
  }
  if(s.extra.length>1)building(8,-8,6,6,5+Math.min(s.extra.length,9),accent)
  else {tree(11,-5,7);tree(8,-7,6)}
  tree(11,3,6,lime)
  if(s.extra.length>2){box(-10,1,8,7,2,3,accent);box(-8,3,8,4,1,3,'#35496a');put(-4,2,10,glass)}
 }
 let angle=0, state, old=new Map(), raf=0
 function tint(c,scale){
  const k=c+scale
  if(!tintCache.has(k))tintCache.set(k,'rgb('+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*scale)).join(',')+')')
  return tintCache.get(k)
 }
 function render(animated){
  cancelAnimationFrame(raf)
  vox.clear()
  if(state.area==='mc')server(state);else store(state)
  const co=[1,0,-1,0][angle],sn=[0,1,0,-1][angle]
  const faces=[],current=new Map()
  for(const [key,{x,y,z,c}] of vox){
   const a=x*co+z*sn,b=z*co-x*sn
   const top=!vox.has(key+9216),left=!vox.has(key+idx(-sn,0,co)),right=!vox.has(key+idx(co,0,sn))
   current.set(key,c)
   if(top||left||right)faces.push({u:a-b,v:(a+b)*.46-y*1.22,order:a+b+y,c,top,left,right,fresh:old.get(key)!==c})
  }
  old=current;faces.sort((a,b)=>a.order-b.order)
  const u=faces.map(f=>f.u),v=faces.map(f=>f.v)
  const minX=Math.min(...u), maxX=Math.max(...u),minY=Math.min(...v),maxY=Math.max(...v)
  const size=Math.min(canvas.width/(maxX-minX+7),canvas.height/(maxY-minY+5))
  const ox=canvas.width/2-size*(minX+maxX)/2,oy=canvas.height/2-size*((minY+maxY)/2+.53)
  function poly(c,x1,y1,x2,y2,x3,y3,x4,y4){
   ctx.fillStyle=ctx.strokeStyle=c;ctx.beginPath()
   ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineTo(x3,y3);ctx.lineTo(x4,y4);ctx.closePath()
   ctx.fill();ctx.stroke()
  }
  const start=performance.now()
  function frame(now){
   let p=animated?Math.min(1,(now-start)/280):1
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)
   ctx.lineWidth=.85/size
   for(const {u,v,c,top,left,right,fresh} of faces){
    ctx.setTransform(size,0,0,size,ox+size*u,oy+size*(v-(fresh?3*(1-p)**3:0)))
    if(left)poly(tint(c,.87),-1,0,0,.46,0,1.68,-1,1.22)
    if(right)poly(tint(c,.67),0,.46,1,0,1,1.22,0,1.68)
    if(top)poly(c,0,-.46,1,0,0,.46,-1,0)
   }
   if(p<1)raf=requestAnimationFrame(frame)
   else if(mini){
    const small=mini.getContext('2d')
    small.clearRect(0,0,mini.width,mini.height)
    small.drawImage(canvas,0,0,mini.width,mini.height)
   }
  }
  frame(start)
 }
 return {update(s){const prev=!!state;state=s;render(prev&&!matchMedia('(prefers-reduced-motion: reduce)').matches)},rotate(){angle=(angle+1)%4;render(false)}}
}
