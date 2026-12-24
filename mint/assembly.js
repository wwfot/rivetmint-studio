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
// Ambient visibility sampled once at the four corners of each plate.
// Ignore consecutive samples along this strand. Only the other turns of the
// knot cast these soft shadows. Local grooves are shaded separately.
function cornerLight(plates,index){
  const {pos,x,y}=plates[index];
  const delta=new Vector3();
  return [[-1,-1],[1,-1],[-1,1],[1,1]].map(([i,j])=>{
    const p=pos.clone().addScaledVector(x,i*.71).addScaledVector(y,j*.71);
    let shadow=0;
    for(let n=13;n<=N-13;n+=3){
      const other=plates[(index+n)%N];
      delta.subVectors(other.pos,p);
      const distance2=delta.lengthSq();
      if(distance2>14)continue;
      const facing=Math.max(0,i*delta.dot(x)+j*delta.dot(y));
      shadow+=Math.min(1,facing/Math.sqrt(distance2+.001))*Math.exp(-distance2*.49);
    }
    return .29+.71*Math.exp(-shadow*1.6);
  });
}
const vertexShader=`
attribute vec3 data;
attribute vec4 light;
varying float visibility;
uniform float unfold;
varying vec3 vNormal,local,normalLocal,world;
varying float phase;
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
  vec3 direction=center/max(length(center),.0001);
  center+=f*(direction*(.72+1.5*data.z)+vec3(0.,0.,1.4*sin(angle*6.)));
  vec4 view=modelViewMatrix*vec4(mat3(instanceMatrix)*p+center,1.);
  world=view.xyz;
  vNormal=normalMatrix*mat3(instanceMatrix)*n;
  local=position;normalLocal=normal;phase=data.x;
  vec2 uv=clamp(position.xy/1.46+.5,0.,1.);
  visibility=mix(mix(light.x,light.y,uv.x),mix(light.z,light.w,uv.x),uv.y);
  gl_Position=projectionMatrix*view;
}`;
// The studio is defined in camera space. A finite radius gives specular
// reflections parallax across broad faces and narrow polished bevels.
const fragmentShader=`
uniform float clock,unfold,knot;
varying vec3 vNormal,local,normalLocal,world;
varying float phase;
varying float visibility;
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float box(float x,float width,float penumbra){
  return 1.-smoothstep(width,width+penumbra,abs(x));
}
vec3 studio(vec3 d,float gloss){
  float y=d.y+.21*d.x+.075*sin(clock*.56);
  float x=d.x-.32*d.z;
  float a=mix(.29,.084,gloss);
  vec3 light=mix(vec3(.34,.45,.56),vec3(.78,.83,.88),smoothstep(-.75,.95,y));
  // Overhead diffuser, warm key, icy bounce and two negative-fill flags.
  light+=vec3(.33,.33,.32)*box(y-.59,.115,a);
  light+=vec3(.48,.43,.36)*box(x+.49,.084,a*.94);
  light+=vec3(.36,.43,.49)*box(y+.58,.056,a);
  light+=vec3(.31,.38,.42)*box(d.z+.31*d.y-.7,.04,a*.83);
  light*=1.-vec3(.64,.62,.56)*box(y-.06,.032,a*1.12);
  light*=1.-vec3(.60,.54,.42)*box(d.x+.19*d.z-.43,.03,a);
  return light;
}
void main(){
  vec3 n=normalize(vNormal),v=normalize(vec3(-world.xy*.032,1.));
  vec3 pos=world+vec3(0.,-.2,20.);
  n=normalize(n+vec3(pos.xy*.023,0.));
  float bevel=clamp((1.-max(max(abs(normalLocal.x),abs(normalLocal.y)),abs(normalLocal.z)))*6.,0.,1.);
  vec3 r=reflect(-v,n);
  // A bevel can occupy less than a pixel. Integrate its brightest
  // reflections into the environment average instead of sparkling.
  float footprint=smoothstep(.19,1.12,length(fwidth(n)));
  vec3 studioLight=studio(normalize(r+pos*.162),bevel*(1.-footprint));
  studioLight=mix(studioLight,vec3(.73,.79,.86),footprint*.71);
  float grazing=pow(1.-clamp(dot(n,v),0.,1.),3.);
  float side=pow(abs(normalLocal.z),6.);
  float cavity=mix(.24,1.,smoothstep(.56,.738,max(abs(local.x),abs(local.y))));
  float occlusion=mix(visibility,1.,smoothstep(0.,.66,unfold));
  float groove=side*(1.-unfold)*knot;
  float ao=mix(1.,cavity,groove)*occlusion;
  // Cool interreflection from the neighbouring lamella.
  studioLight=mix(studioLight,vec3(.65,.73,.79),groove*.36);
  float depth=.53+.47*smoothstep(-2.2,1.9,pos.z);
  float cut=fract(phase*3.+.573);
  float accent=1.-step(.122,cut);
  float seam=step(.207,cut)*(1.-step(.229,cut));
  vec3 alloy=mix(vec3(1.,.997,.989),vec3(.42,.79,1.07),accent);
  alloy=mix(alloy,vec3(.46,.59,.7),seam);
  vec3 color=studioLight*alloy;
  color+=vec3(.13,.14,.17)*grazing+.115*bevel;
  color=mix(color,vec3(1.14),smoothstep(.96,1.45,studioLight.g)*.43);
  color*=depth*ao;
  color+=vec3(.034,.055,.086)*(1.-ao*.65);
  // Compress bright reflectors; keep subtle gradients in the silver.
  vec3 over=max(color-.76,vec3(0.));
  color=min(color,vec3(.76))+.33*over/(over+.31);
  float grain=hash(gl_FragCoord.xy)+.5*hash(floor(local.xy*vec2(95.,540.)));
  color+=(grain-.75)*.025;
  gl_FragColor=vec4(color,1.);
}`;
export function assembly(kind='knot'){
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'});
  if(!context)throw new Error('WebGL 2 unavailable');
  const renderer=new WebGLRenderer({canvas,context,alpha:true});
  const scene=new Scene(),cam=new OrthographicCamera(-4,4,4,-4,.1,80);
  cam.position.z=20;
  const {plates,pitch,size}=kind==='knot'?frames():catalogue(kind);
  const geometry=new RoundedBoxGeometry(...(size||[1.46,1.46,pitch*.87,1,.044]));
  const uniforms={unfold:{value:0},clock:{value:0},knot:{value:kind==='knot'?1:0}};
  const material=new ShaderMaterial({vertexShader,fragmentShader,uniforms});
  const body=new InstancedMesh(geometry,material,plates.length),attrs=[],light=[];
  plates.forEach(({pos,x,y,z,shade},i)=>{
    light.push(...(kind==='knot'?cornerLight(plates,i):[1,1,1,1]));
    attrs.push(shade??i/N,i,Math.pow(Math.sin(i*1.683),2));
    body.setMatrixAt(i,new Matrix4().makeBasis(x,y,z).setPosition(pos));
  });
  geometry.setAttribute('light',new InstancedBufferAttribute(new Float32Array(light),4));
  geometry.setAttribute('data',new InstancedBufferAttribute(new Float32Array(attrs),3));
  scene.add(body);
  canvas.setAttribute('aria-hidden','true');
  let w=0,h=0,resolution=0;
  function paint(width,height,{a=0,b=0,c=0,explode=0,time=0,zoom=1,quality=1}={}){
    if(!width||!height)return;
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
