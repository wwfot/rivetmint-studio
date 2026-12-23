(() => {
  const box=document.getElementById('contact');
  document.querySelectorAll('[data-contact]').forEach(button=>button.onclick=()=>box.showModal());
  box.querySelector('.close').onclick=()=>box.close();
  box.addEventListener('click',e=>{
    if(e.target!==box)return;
    const rect=box.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)box.close();
  });
  const links=document.querySelectorAll('.works-list a');
  const still=document.querySelector('.still');
  let active=links[0];
  active.classList.add('focus');
  function select(link){
    if(link===active)return;
    active.classList.remove('focus');active=link;
    link.classList.add('focus');
    const picture=new Image();
    picture.alt=link.querySelector('span').textContent;
    picture.onload=()=>{
      if(link!==active)return;
      still.href=link.href;
      still.querySelector('span').textContent=link.dataset.task;
      still.querySelector('div').replaceChildren(picture);
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
        picture.animate([{opacity:.6,transform:'scale(1.024)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'});
    };
    picture.src='assets/'+link.dataset.still+'.webp';
  }
  links.forEach(link=>{
    link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')select(link)});
    link.addEventListener('focus',()=>select(link));
  });
})();
