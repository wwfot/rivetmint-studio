// The key art is independent of the working maquette. Load WebGL only on request.
const stage=document.querySelector('.world-stage');
const dialog=document.querySelector('#world');
const launch=document.querySelector('.study-link');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const range=dialog.querySelector('input');
let model,loading=false,frame=0,last=0,turn=0,lost=false;
function render(time){
  frame=0;
  if(!dialog.open||!model||lost||document.hidden)return;
  const target=range.valueAsNumber/100;
  const rate=motion.matches?1:1-Math.exp(-Math.min(time-last,48)/85);
  last=time;
  turn+=(target-turn)*rate;
  model.paint(model.canvas.clientWidth,model.canvas.clientHeight,{b:turn*.74});
  stage.classList.add('rendered');
  if(Math.abs(turn-target)>.001)draw();
}
function draw(){if(!frame)frame=requestAnimationFrame(render)}
const resize=new ResizeObserver(draw);
async function prepare(){
  if(loading||model)return;
  loading=true;
  try{
    const {valley}=await import('./valley.js?v=67');
    model=valley();
    stage.append(model.canvas);
    model.canvas.addEventListener('webglcontextlost',event=>{
      event.preventDefault();lost=true;stage.classList.remove('rendered');range.parentElement.hidden=true;
    });
    model.canvas.addEventListener('webglcontextrestored',()=>{
      lost=false;range.parentElement.hidden=false;draw();
    });
    range.parentElement.hidden=false;
    draw();
  }catch{ /* Keep the pre-rendered view of the same model. */ }
}
launch.hidden=false;
launch.onclick=()=>{dialog.showModal();resize.observe(stage);prepare();draw()};
dialog.querySelector('button').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{resize.disconnect();cancelAnimationFrame(frame);frame=0});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
range.oninput=draw;
motion.addEventListener('change',draw);
let start;
stage.onpointerdown=e=>{
  if(!model||!e.isPrimary||e.button!==0)return;
  stage.setPointerCapture(e.pointerId);
  start={x:e.clientX,angle:range.valueAsNumber};
};
stage.onlostpointercapture=()=>{start=null};
stage.onpointermove=e=>{
  if(!start)return;
  range.value=start.angle+250*(e.clientX-start.x)/stage.clientWidth;
  draw();
};
window.addEventListener('pagehide',e=>{
  cancelAnimationFrame(frame);frame=0;
  if(!e.persisted){resize.disconnect();model?.dispose()}
});
window.addEventListener('pageshow',draw);
