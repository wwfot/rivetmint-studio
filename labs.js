(() => {
  const buttons = [...document.querySelectorAll('.lb-filters button')];
  const cards = [...document.querySelectorAll('#labs article')];
  const old = {item:'aetheria-design',textures:'aetheria-design',character:'frostveil-site',quest:'riftbound','menu-demo':'riftbound',launcher:'nexus-launcher'};
  function filter(group) {
    for(const button of buttons) button.setAttribute('aria-pressed',String(group===button.dataset.group));
    for(const card of cards) card.hidden = !!group && group!==card.dataset.group;
  }
  function followHash(){
    const hash=location.hash.slice(1);
    const card=cards.find(el=>el.id===hash || el.id===old[hash]);
    filter('');
    if(card){
      card.scrollIntoView({block:'start'});
      document.querySelector('.switch').hash=card.id;
    }
  }
  for(const button of buttons) button.onclick=()=>{
    filter(button.dataset.group);
    history.replaceState(null,'',location.pathname+location.search);
    document.querySelector('.switch').hash='';
  };
  window.addEventListener('hashchange',followHash);
  followHash();
})();
