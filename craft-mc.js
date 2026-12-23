(() => {
  const stage = document.querySelector('.hero');
  const film = stage.querySelector('.mc-film');
  const frames = Array.from(film.querySelectorAll('button'));
  const mark = () => frames.forEach(frame => frame.setAttribute('aria-pressed',String(frame.getAttribute('aria-label').toLowerCase()===stage.dataset.world)));
  frames.forEach((frame,index) => {
    frame.onclick = () => setWorld(index);
    frame.onkeydown = event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key==='ArrowRight' ? 1 : -1;
      const next = (index + direction + frames.length) % frames.length;
      setWorld(next);
      frames[next].focus({preventScroll:true});
    };
  });
  new MutationObserver(mark).observe(stage,{attributes:true,attributeFilter:['data-world']});
  mark();

  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length===1 && !event.target.closest('button,a') ? event.touches[0] : null;
  },{passive:true});
  stage.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX-start.clientX;
    const dy = event.changedTouches[0].clientY-start.clientY;
    if (Math.abs(dx)>50 && Math.abs(dx)>2*Math.abs(dy)) setWorld(currentWorld+(dx<0?1:-1));
    start=null;
  },{passive:true});
})();
