// Retain the fully rendered frame for reduced motion, low data and WebGL loss.
const stage=document.querySelector('[data-form]');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let model,loading=false,seen=false,frame=0,last=0;
const point={x:0,y:0};
let x=0,y=0;
function render(time){
  frame=0;
  if(!seen||!model||motion.matches||document.hidden)return;
  const rate=1-Math.exp(-Math.min(time-last,48)/105);
  last=time;
  x+=(point.x-x)*rate;y+=(point.y-y)*rate;
  model.paint(stage.clientWidth,stage.clientHeight,{zoom:.93,a:y*.34,b:x*.7,c:-x*.09,time:y*2});
  stage.classList.add('rendered');
  if(Math.abs(x-point.x)+Math.abs(y-point.y)>.001)draw();
}
function draw(){if(!frame)frame=requestAnimationFrame(render)}
async function prepare(){
  if(!seen||motion.matches||navigator.connection?.saveData){
    stage.classList.remove('rendered');return;
  }
  if(model){draw();return}
  if(loading)return;
  loading=true;
  try{
    const factory=stage.dataset.form==='mc'
      ? (await import('./valley.js?v=67')).valley
      : (await import('./assembly.js?v=65')).assembly;
    model=factory(stage.dataset.form);
    stage.append(model.canvas);
    model.canvas.addEventListener('webglcontextlost',event=>{
      event.preventDefault();stage.classList.remove('rendered');
    });
    model.canvas.addEventListener('webglcontextrestored',draw);
    draw();
  }catch{ /* The poster is the same geometry rendered at rest. */ }
}
const watch=new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;prepare()});
watch.observe(stage);
const size=new ResizeObserver(draw);size.observe(stage);
motion.addEventListener('change',prepare);
stage.addEventListener('pointermove',e=>{
  if(motion.matches||e.pointerType!=='mouse')return;
  const box=stage.getBoundingClientRect();
  point.x=(e.clientX-box.left)/box.width-.5;point.y=(e.clientY-box.top)/box.height-.5;
  draw();
});
stage.addEventListener('pointerleave',()=>{point.x=point.y=0;draw()});
window.addEventListener('pageshow',prepare);
window.addEventListener('pagehide',e=>{
  cancelAnimationFrame(frame);frame=0;
  if(!e.persisted){watch.disconnect();size.disconnect();model?.dispose()}
});
