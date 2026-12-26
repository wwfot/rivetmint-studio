import * as T from '../vendor/three.module.js'
const stage=document.querySelector('.mark9'),button=stage.querySelector('button')
const still=matchMedia('(prefers-reduced-motion:reduce)')
function mount(){
 const canvas=stage.querySelector('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl)return
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-191,191,191,-191,1,2000)
 camera.position.z=688
 const root=new T.Group()
 scene.add(root)
 // Studio softboxes reflected across the cut metal.
 const env=document.createElement('canvas')
 env.width=1024;env.height=512
 const ctx=env.getContext('2d'),g=ctx.createLinearGradient(0,0,85,512)
 ;['#bedafa','#ffffff','#49637a','#101d36','#b7d3f0','#ffffff','#455063','#0a1a31','#b8ddff','#fff','#536e90','#bed4ec'].forEach((c,i)=>g.addColorStop(i/11,c))
 ctx.fillStyle=g;ctx.fillRect(0,0,1024,512)
 for(const x of [40,247,420,605,870]){
  ctx.fillStyle='#061730';ctx.fillRect(x,120,54,260)
  ctx.fillStyle='white';ctx.fillRect(x+48,60,55,295)
 }
 const map=new T.CanvasTexture(env)
 map.mapping=T.EquirectangularReflectionMapping;map.colorSpace=T.SRGBColorSpace
 scene.environment=map
 const key=new T.DirectionalLight(0xfffaff,2.1);key.position.set(-5,8,4);scene.add(key)
 const rim=new T.DirectionalLight(0x9addff,2.5);rim.position.set(6,0,-1);scene.add(rim)
 const alloy=(color,metalness=.88,roughness=.21)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const edge=alloy(0xc4d6ee,.98,.12),blue=alloy(0x1476ee,.56,.16),dark=alloy(0x0b2548,.85,.23),ice=alloy(0x76daff,.38,.14)
 const face=new T.ShaderMaterial({vertexShader:`
 varying vec3 v;varying vec3 n;
 void main(){v=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 v;varying vec3 n;
 void main(){
 float u=.49+(v.y+.47*v.x)/390.+n.x*.34+n.y*.21;
 float stripe=sin(u*9.-1.4)*.5+.5;
 float grain=fract(sin(dot(floor(v.xy*vec2(.08,3.)),vec2(12.9898,78.233)))*43758.545);
 vec3 c=mix(vec3(.29,.41,.56),vec3(.95,.995,1.),smoothstep(.0,.85,stripe));
 c+=.25*exp(-abs(u-.19)*14.)+.17*exp(-abs(u-.83)*28.)+(grain-.5)*.064;
 gl_FragColor=vec4(c,1.);
 }`})
 const shape=new T.Shape()
 ;[[0,0],[175,0],[226,51],[226,116],[177,165],[145,165],[240,256],[153,256],[60,165],[60,256],[0,256],[0,156],[50,106],[166,106],[166,59],[0,59]].forEach(([x,y],i)=>shape[i?'lineTo':'moveTo'](x-119,128-y))
 shape.closePath()
 function part(geometry,material,x,y,z,parent=root){
  const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 const layers=[]
 function plate(z,depth,bevel,material){
  const geo=new T.ExtrudeGeometry(shape,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:4})
  const m=part(geo,material,0,0,z);layers.push(m);return m
 }
 plate(-44,9,3,edge);plate(-30,4,2,dark)
 plate(-23,35,3,blue)
 for(let i=0;i<6;i++)plate(-22+i*6,1,3.6,i===2?ice:blue).scale.z=.45
 plate(18,4,2,ice);plate(27,4,3,dark)
 const cap=plate(37,8,4,[face,edge])
 for(const [r,z,mat] of [[22,12,edge],[20,13,dark],[17,15,blue],[13,17,ice],[12,18,blue]]){
  const pin=part(new T.CylinderGeometry(r,r,4,64),mat,-49,-7,z,cap);pin.rotation.x=Math.PI/2
 }
 const cubes=[[128,103,-42,21],[-146,-42,2,14],[136,-39,36,9],[-91,148,-33,10],[-121,-136,-28,7],[147,70,-38,7]].map(([x,y,z,s],i)=>{
  const cube=part(new T.BoxGeometry(s,s,s),i%3===0?blue:i%3===1?edge:ice,x,y,z)
  cube.rotation.set(.45,.7,i*.7);return cube
 })
 const zs=layers.map(m=>m.position.z)
 let tx=0,ty=0,x=0,y=0,spread=0,id=0,visible=false,open=false,scroll=0
 let last=0
 function paint(now=performance.now()){
  id=0;if(!visible||document.hidden)return
  const to=open?1:0
  const damping=still.matches?1:1-Math.exp(-Math.min(96,now-last)/120)
  last=now
  spread+=(to-spread)*damping
  x+=(tx-x)*damping;y+=(ty-y)*damping
  const s=still.matches?0:scroll
  root.rotation.set(.14+y*.24+s*.26,-.45+x*.41-.5*spread-.45*s,-.09+.18*s)
  root.scale.setScalar(1-.12*spread)
  layers.forEach((m,i)=>m.position.z=zs[i]*(1+1.12*spread+.47*s))
  cubes.forEach((m,i)=>m.rotation.y=.6+s*3+x+i*spread)
  renderer.render(scene,camera)
  if(Math.abs(x-tx)+Math.abs(y-ty)+Math.abs(spread-to)>.001)draw()
 }
 function draw(){if(!id){if(performance.now()-last>150)last=performance.now()-16;id=requestAnimationFrame(paint)}}
 function fit(){
  const size=Math.min(920,Math.ceil(canvas.clientWidth*Math.min(devicePixelRatio,1.75)))
  if(size&&size!==canvas.width){renderer.setSize(size,size,false);draw()}
 }
 const resize=new ResizeObserver(fit)
 resize.observe(canvas)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;draw()}).observe(stage)
 stage.onpointermove=e=>{
  if(still.matches||e.pointerType!=='mouse')return
  const b=stage.getBoundingClientRect();tx=(e.clientX-b.left)/b.width-.5;ty=(e.clientY-b.top)/b.height-.5;draw()
 }
 stage.onpointerleave=()=>{tx=ty=0;draw()}
 button.hidden=false
 button.onclick=()=>{open=!open;button.setAttribute('aria-pressed',String(open));button.lastElementChild.textContent=button.dataset[open?'close':'open'];draw()}
 document.addEventListener('visibilitychange',draw)
 canvas.onwebglcontextlost=()=>{stage.classList.remove('live');button.hidden=true}
 canvas.onwebglcontextrestored=()=>{draw();stage.classList.add('live');button.hidden=false}
 window.ScrollTrigger?.create({trigger:stage,start:'center 45%',end:'bottom top',onUpdate:self=>{scroll=self.progress;draw()}})
 visible=true;fit();requestAnimationFrame(()=>requestAnimationFrame(()=>stage.classList.add('live')))
}
if(!still.matches)mount()
