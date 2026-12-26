import * as T from '../vendor/three.module.js'
export function monogram(scene) {
 const root=new T.Group()
 root.scale.setScalar(.68)
 root.position.set(0,87,-5)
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
  const mesh=new T.Mesh(geometry,material);mesh.castShadow=true;mesh.position.set(x,y,z);parent.add(mesh);return mesh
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
 const zs=layers.map(layer=>layer.position.z)
 return {root,explode(value){
   layers.forEach((m,i)=>m.position.z=zs[i]*(1+value*1.35))
 }}
}
