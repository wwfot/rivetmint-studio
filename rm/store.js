/* Only public service codes are persisted. Notes and contact fields stay in their forms. */
(()=>{
 const store='rm.services.v1'
 const read=()=>{try{return JSON.parse(localStorage.getItem(store)||'null')}catch{return null}}
 let selected=read()
 if(!Array.isArray(selected)){
   selected=[]
   try{
    selected.push(...JSON.parse(sessionStorage.getItem('rivetmint.business.selection')||'[]').map(id=>'biz:'+id))
    for(const [key] of JSON.parse(sessionStorage.getItem('rivetmint.jobs.'+document.documentElement.lang)||'[]'))selected.push('mc:'+key.split('/')[0])
   }catch{}
 }
 const group=prefix=>selected.filter(k=>k.startsWith(prefix+':')).map(k=>k.split(':')[1])
 function save(next,source='portal'){
  selected=[...new Set(next.filter(k=>/^(mc|biz):[a-z-]+$/.test(k)))]
  try{localStorage.setItem(store,JSON.stringify(selected))}catch{}
  window.dispatchEvent(new CustomEvent('rmchange',{detail:source}))
 }
 function replace(prefix,ids,source){save([...selected.filter(k=>!k.startsWith(prefix+':')),...ids.map(id=>prefix+':'+id)],source)}
 window.rmStore={group,save,replace,all:()=>[...selected],toggle:k=>save(selected.includes(k)?selected.filter(x=>x!==k):[...selected,k])}
 const reload=()=>{const keys=read();if(Array.isArray(keys)&&JSON.stringify(selected)!==JSON.stringify(keys)){selected=keys;window.dispatchEvent(new CustomEvent('rmchange',{detail:'restore'}))}}
 addEventListener('pageshow',reload)
 addEventListener('storage',e=>{if(e.key===store)reload()})
})()
