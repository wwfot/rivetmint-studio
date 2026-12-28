/* Bookmarks, the main router and links in the workspace share this map.
 * Only public IDs cross page boundaries. Never forward a full legacy query. */
(()=>{
 'use strict'
 const mc=new Set('plugins-custom mods bedrock minigames packs gamedesign builds terrain textures models design video web forums launchers bots marketing infra performance audit qa support'.split(' '))
 const aliases={'paper-plugins':'mc:plugins-custom','business-website':'biz:web','minecraft-launch':'mc:kit-launch',docs:'mc:plugins-custom'}
 const id=/^[a-z0-9-]+$/
 function resolve(input){
  const u=new URL(input,location.href)
  if(u.origin!==location.origin||!u.pathname.startsWith(new URL('.',location.href).pathname))return ''
  const file=u.pathname.split('/').pop()
  const en=file==='en.html'||file.endsWith('-en.html')
  const name=file.replace(/(-en)?\.html$/,'')
  const suffix=en?'-en.html':'.html',catalog='catalog'+suffix,home=en?'en.html':'index.html'
  const q=u.searchParams,h=u.hash.slice(1)
  const wizard=catalog+'?build=1',project=catalog+'#project'
  const shared=ids=>catalog+'?'+new URLSearchParams({selection:ids.filter(k=>/^[a-z]+:[a-z0-9-]+$/.test(k)).slice(0,160).join(',')})
  const detail=key=>catalog+'#'+(key.includes(':kit-')?'packs':key.split(':')[0])+'/'+key
  const landing=['','index','en'].includes(name)
  if(name==='shop'){
   if(q.has('plugin')||q.has('selection')||['editor','install','plugin-catalog','mint-form','shop-q','mc-version','open-pack','pack'].includes(h))
    return 'plugin-tools'+suffix+u.search+u.hash
   if(['welcome','links','coords','studio','pro'].includes(h))return 'shop'+suffix+'#product/'+h
   return ''
  }
  if(name==='desk'){
   if(q.has('compose')||q.has('operator'))return ''
   if(q.has('selection'))return shared(q.get('selection').split(','))
   if(h==='saved')return catalog+'?saved=1&list=1'
   if(h==='compare')return catalog+'?list=1&compare=1'
   return ''
  }
  if(mc.has(name))return detail('mc:'+name)
  if(Object.hasOwn(aliases,name))return detail(aliases[name])
  if(name==='packages')return catalog+(q.get('area')==='mc'?'?category=mc':q.get('area')==='biz'?'?audience=business':'')+'#packs'
  if(name==='config'){
   if(q.get('edit')==='1'){
    // Preserve quantities and modifiers on configurations saved before Catalog 2.
    const area=q.get('area')==='biz'?'biz':'mc'
    try{
     if(JSON.parse(localStorage.getItem('rm8.configs')||'{}')?.[area]?.state||
        localStorage.getItem('rm.config.draft.'+area))return ''
    }catch{}
   }
   return wizard+(q.get('area')==='mc'?'&category=mc':'')
  }
  if(!landing&&!['builder','brief','minecraft','business','studio'].includes(name))return ''
  if(q.has('selection'))return shared(q.get('selection').split(','))
  if(h.startsWith('plan-')&&/^plan-[a-zA-Z0-9-]+$/.test(h))return catalog+'?draft='+h.slice(5)
  const kit=q.get('kit')||q.get('pack')
  const group=name==='business'||((landing||name==='studio'||name==='brief')&&['brand','shop','sales','review'].includes(kit))?'biz':'mc'
  if(kit&&id.test(kit)){
   const key=group+':kit-'+kit
   if(q.has('items'))return catalog+'?'+new URLSearchParams({bundle:key,items:q.get('items').split(',').filter(k=>id.test(k)).slice(0,160).join(',')})
   return detail(key)
  }
  if(q.has('service'))return shared(q.getAll('service').flatMap(s=>s.split(',')).map(k=>group+':'+k))
  if(h==='bundles')return catalog+'#packs'
  if(['estimate','project','contact'].includes(h))return project
  if(['brief','architect','quick10','plan','share','message','note10','goal','scope','request'].includes(h))return wizard
  if(name==='builder')return wizard
  if(name==='business')return h.startsWith('service-')&&id.test(h.slice(8))?detail('biz:'+h.slice(8)):catalog+'#biz'
  if(h==='plugins'||mc.has(h))return detail('mc:'+(h==='plugins'?'plugins-custom':h))
  if(name==='minecraft')return catalog+'#mc'
  if(['expertise','approach','process','studio'].includes(h))return home+'#about'
  if(h==='minecraft')return catalog+'#mc'
  if(h==='business')return catalog+'#biz'
  if(h==='find-service')return catalog+'?list=1'
  if(['directions','services','cards','pricing','rates'].includes(h))return catalog
  if(name==='brief')return wizard
  if(name==='studio')return home+'#about'
  return ''
 }
 window.shoreRoute=resolve
 if(document.currentScript?.hasAttribute('data-forward')){
  const target=resolve(location.href)
  if(target)location.replace(target)
 }
})()
