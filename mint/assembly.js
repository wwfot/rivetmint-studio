import {Scene, OrthographicCamera, WebGLRenderer, RoundedBoxGeometry, ShaderMaterial,
  InstancedMesh, InstancedBufferAttribute, Vector3, Matrix4} from '../vendor/three.module.js?v=62';

// A single draw call for 144 separate pieces. Equal distance sampling keeps
// spacing independent of curvature. Each plate has its own local frame.
const N=144, tau=2*Math.PI;
function point(t){
  return new Vector3(Math.sin(t)+2*Math.sin(2*t),Math.cos(t)-2*Math.cos(2*t),-1.09*Math.sin(3*t));
}
function frames(){
  const lengths=[0], samples=N*16, plates=[];
  let prev=point(0);
  for(let i=1;i<=samples;i++){
    const p=point(tau*i/samples);
    lengths.push(lengths[i-1]+p.distanceTo(prev));prev=p;
  }
  const pitch=lengths[samples]/N;
  let j=1;
  for(let i=0;i<N;i++){
    const u=i*pitch;
    while(lengths[j]<u)j++;
    const t=tau*(j-1+(u-lengths[j-1])/(lengths[j]-lengths[j-1]))/samples;
    const pos=point(t),z=point(t+.001).sub(point(t-.001)).normalize();
    const x=new Vector3(-z.y,z.x,0).normalize().applyAxisAngle(z,.45*Math.sin(t*3+.4)+.47);
    const y=z.clone().cross(x);
    plates.push({pos,x,y,z});
  }
  return {plates,pitch};
}
// Related sculptures for the two catalogues. Both reuse the same shader
// and rotate as one object. No animation clock runs while they are at rest.
function catalogue(kind){
  const plates=[], voxel=kind==='mc';
  function add(pos,axis,a,blue){
    const basis=[[1,0,0],[0,1,0],[0,0,1]].map(v=>new Vector3(...v).applyAxisAngle(axis,a));
    plates.push({pos,x:basis[0],y:basis[1],z:basis[2],shade:blue ? .155 : (plates.length%13===1 ? .22 : 0)});
  }
  const up=new Vector3(0,1,0);
  if(voxel){
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
      const blue=(i===1&&j===0&&k===1)||(j===1&&i===-1&&k===0)||(j===-1&&i===-1&&k===1);
      const offset=(i===1&&j===1&&k===1) ? .41 : 0;
      add(new Vector3(i*1.52+offset,j*1.52+offset,k*1.52+offset),up,0,blue);
    }
  }else{
    for(let i=0;i<29;i++){
      const u=i/28;
      add(new Vector3(0,(u-.5)*4.85,0),up,u*1.55-.52,i===6||i===7||i===8||i===21);
    }
  }
  return {plates,size:voxel?[1.425,1.425,1.425,2,.079]:[4.32,.131,4.32,2,.061]};
}
const vertexShader=`
attribute vec3 data;
uniform float unfold;
varying vec3 vNormal,local,normalLocal,world;
varying vec3 spec;
void main(){
  vec3 p=position;
  float angle=data.x*6.2831853;
  float f=unfold;
  float a=f*(1.15*sin(3.*angle)+.7);
  mat2 tilt=mat2(cos(a),-sin(a),sin(a),cos(a));
  p.xy=tilt*p.xy;
  vec3 n=normal;
  n.xy=tilt*n.xy;
  p*=1.-.33*f;
  vec3 center=instanceMatrix[3].xyz;
  vec3 direction=normalize(center);
  center+=f*(direction*(.72+1.5*data.z)+vec3(0.,0.,1.4*sin(angle*6.)));
  vec4 view=modelViewMatrix*vec4(mat3(instanceMatrix)*p+center,1.);
  world=view.xyz;
  vNormal=normalMatrix*mat3(instanceMatrix)*n;
  local=position;normalLocal=normal;spec=data;
  gl_Position=projectionMatrix*view;
}`;
// Studio strips reflected in brushed aluminium with an satin blue seam.
// Fragment colors below are authored directly in display space.
const fragmentShader=`
uniform float clock,unfold;
varying vec3 vNormal,local,normalLocal,world,spec;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float softBox(float v,float c,float w,float blur){return 1.-smoothstep(w,w+blur,abs(v-c));}
void main(){
  vec3 n=normalize(vNormal),v=normalize(vec3(-world.xy*.033,1.));
  vec3 r=reflect(-v,n);
  float sweep=sin(clock*.58)*.095;
  float y=r.y+.22*r.x+sweep;
  float intensity=.155+.36*max(0.,y)+.18*max(0.,r.x);
  intensity+=.69*softBox(y,.53,.105,.27)+.68*softBox(y,-.54,.085,.29);
  intensity+=.86*softBox(r.x-.34*r.z,-.525,.07,.14);
  intensity+=.68*softBox(r.z+.14*r.y,.79,.055,.12);
  intensity*=1.-.84*softBox(y,.07,.075,.09);
  intensity*=1.-.90*softBox(r.x+.19*r.z,.48,.07,.15);
  float edge=pow(1.-abs(n.z),2.6);
  float side=pow(abs(normalLocal.z),6.);
  float cavity=mix(.16,1.,smoothstep(.56,.735,max(abs(local.x),abs(local.y))));
  float ao=mix(1.,cavity,side*(1.-unfold));
  float depth=.58+.42*smoothstep(-21.7,-18.,world.z);
  float shine=(intensity+.22*edge)*ao*depth;
  float cut=fract(spec.x*3.+.573);
  float accent=1.-step(.122,cut);
  // Pale anodised aluminium with a narrow graphite seam.
  float graphite=step(.207,cut)*(1.-step(.241,cut));
  float fill=.09+.095*ao;
  vec3 silver=vec3(.82,.866,.91)*shine+vec3(.80,.91,1.)*fill;
  vec3 enamel=vec3(.125,.24,.335)*ao+vec3(.36,.575,.72)*shine;
  enamel+=vec3(.30,.28,.21)*smoothstep(1.05,1.8,shine);
  vec3 carbon=vec3(.044,.067,.095)+vec3(.20,.268,.34)*shine+vec3(.32,.43,.58)*pow(edge,4.)*shine;
  silver=mix(silver,carbon,graphite);
  vec3 col=mix(silver,enamel,accent);
  float rib=abs(local.y+.38);
  if(rib<.024&&abs(normalLocal.x)>.8)col*=.24;
  if(rib<.012&&abs(normalLocal.x)>.8)col+=vec3(.17,.30,.40);
  float grain=hash(gl_FragCoord.xy)+.48*hash(floor(local.xy*vec2(65.,840.)));
  col+=(grain-.75)*.047;
  gl_FragColor=vec4(col,1.);
}`;
export function assembly(kind='knot'){
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'});
  if(!context)throw new Error('WebGL 2 unavailable');
  const renderer=new WebGLRenderer({canvas,context,alpha:true});
  const scene=new Scene(),cam=new OrthographicCamera(-4,4,4,-4,.1,80);
  cam.position.z=20;
  const {plates,pitch,size}=kind==='knot'?frames():catalogue(kind);
  const geometry=new RoundedBoxGeometry(...(size||[1.46,1.46,pitch*.865,1,.038]));
  const uniforms={unfold:{value:0},clock:{value:0}};
  const material=new ShaderMaterial({vertexShader,fragmentShader,uniforms});
  const body=new InstancedMesh(geometry,material,plates.length),attrs=[];
  plates.forEach(({pos,x,y,z,shade},i)=>{
    attrs.push(shade??i/N,i,Math.pow(Math.sin(i*1.683),2));
    body.setMatrixAt(i,new Matrix4().makeBasis(x,y,z).setPosition(pos));
  });
  geometry.setAttribute('data',new InstancedBufferAttribute(new Float32Array(attrs),3));
  scene.add(body);
  canvas.setAttribute('aria-hidden','true');
  let w=0,h=0,resolution=0;
  function paint(width,height,{a=0,b=0,c=0,explode=0,time=0,zoom=1,quality=1}={}){
    if(w!==width||h!==height||resolution!==quality){
      w=width;h=height;resolution=quality;
      const scale=Math.min(1.65,devicePixelRatio,1440/w,1280/h)*quality;
      renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);
      const half=Math.max(3.88,3.98*h/w);
      cam.top=half;cam.bottom=-half;cam.right=half*w/h;cam.left=-cam.right;
      cam.updateProjectionMatrix();
    }
    if(kind==='mc')body.rotation.set(.55+a,-.72+b,-.085+c);
    else if(kind==='biz')body.rotation.set(.48+a,-.88+b,-.23+c);
    else body.rotation.set(.19+a,-.31+b,.29+c);
    body.scale.setScalar(zoom/(1+.38*explode));
    body.position.y=.2;
    uniforms.clock.value=time;uniforms.unfold.value=explode;
    renderer.render(scene,cam);
  }
  return {canvas,paint,dispose(){body.dispose();geometry.dispose();material.dispose();renderer.dispose();canvas.remove()}};
}
