(() => {
  const box=document.getElementById('contact');
  document.querySelectorAll('[data-contact]').forEach(button=>button.onclick=()=>box.showModal());
  box.querySelector('.close').onclick=()=>box.close();
  box.addEventListener('click',e=>{
    if(e.target!==box)return;
    const rect=box.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)box.close();
  });
})();
