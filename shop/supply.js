(()=>{
'use strict'
const $=q=>document.querySelector(q),t=(ru,en)=>document.documentElement.lang==='ru'?ru:en
const goods=[
 ['WHEAT',3,'Пшеница'],['CARROT',2,'Морковь'],['POTATO',2,'Картофель'],
 ['IRON_INGOT',12,'Железо'],['COPPER_INGOT',5,'Медь'],['GOLD_INGOT',15,'Золото'],
 ['COAL',4,'Уголь'],['OAK_LOG',4,'Дуб'],['COBBLESTONE',1,'Булыжник'],
 ['DIAMOND',50,'Алмаз'],['BAMBOO',1,'Бамбук'],['SUGAR_CANE',2,'Тростник'],
 ['REDSTONE',5,'Редстоун'],['LAPIS_LAZULI',4,'Лазурит'],['BONE',2,'Кость'],
 ['PUMPKIN',3,'Тыква'],['MELON_SLICE',1,'Ломтик арбуза'],['STRING',2,'Нить']
]
const list=$('#ms-list'),form=$('#ms-form'),add=$('#items-add')
const names=goods.map(([id,,name])=>t(name,id.toLowerCase().replaceAll('_',' ')))
const rows=goods.slice(0,9).map(([,price],i)=>({i,price}))
let offset=0
$('#ml').value=document.documentElement.lang
function draw(focus){
 list.replaceChildren()
 rows.forEach((row,n)=>{
  const div=document.createElement('div')
  div.className='ms-row';div.dataset.art=row.i
  div.innerHTML='<select></select><input type="number" required min="1" max="1000000"><button type="button">↑</button><button type="button">×</button>'
  const [select,input,up,remove]=div.children
  names.forEach((name,i)=>{
   const option=new Option(name,i)
   option.disabled=rows.some(r=>r!==row&&r.i===i)
   select.add(option)
  })
  select.value=row.i
  input.value=row.price
  for(const [el,label] of [[select,t('Ресурс','Item')+' '+(n+1)],[input,t('Цена','Price')],[up,t('Выше','Move up')],[remove,t('Удалить','Remove')]])el.setAttribute('aria-label',label+' · '+names[row.i])
  up.disabled=!n
  remove.disabled=rows.length===1
  select.onchange=()=>{row.i=+select.value;row.price=goods[row.i][1];draw(n)}
  input.oninput=()=>{row.price=input.value}
  up.onclick=()=>{rows.splice(n,1);rows.splice(n-1,0,row);draw(n-1)}
  remove.onclick=()=>{rows.splice(n,1);draw(Math.min(n,rows.length-1))}
  div.prepend(picture(row.i));list.append(div)
 })
 add.disabled=rows.length===goods.length
 if(focus!=null)list.children[focus].firstChild.focus({preventScroll:true})
 offset=0;preview()
}
add.onclick=()=>{
 const i=goods.findIndex((g,i)=>!rows.some(r=>r.i===i))
 if(i<0)return
 rows.push({i,price:goods[i][1]});draw(rows.length-1)
}
// Original low-resolution item illustrations. The server renders native materials.
function sprite(id){
 const c=document.createElement('canvas');c.width=c.height=16
 const ctx=c.getContext('2d')
 function box(color,x,y,w,h){ctx.fillStyle='#'+color;ctx.fillRect(x,y,w,h)}
 function line(color,x,y,len,w=1){for(let i=0;i<len;i++)box(color,x+i,y-i,w,w)}
 const gems={
  2:['81512d','d99b42','ffe08c'],6:['151521','363445','66657b'],
  9:['0c5059','18cbca','b8fff6'],12:['60081c','d61c31','ff7163'],13:['12245b','2458d4','69a2ff']
 }
 if(gems[id]){
  const [a,b,d]=gems[id]
  box(a,4,2,8,12);box(a,2,4,12,8);box(b,4,4,8,8);box(b,5,3,6,10);box(b,3,5,10,5)
  box(d,4,5,2,4);box(d,6,4,4,2);box('fff',5,5,2,2);box(a,9,10,3,2)
 }else if([3,4,5].includes(id)){
  const [a,b,d]=[['414754','acb7be','f5feff'],['743729','da7041','ffbc84'],['92511d','f7aa18','fff68a']][id-3]
  for(let i=0;i<6;i++){box(a,1+i,8-i,9,6);box(b,2+i,9-i,7,4);box(d,2+i,9-i,7,2)}
  box(a,1,10,1,4);box(d,3,9,3,1)
 }else if([7,8,15].includes(id)){
  const [a,b,d]=[['503421','83562f','e4ad62'],['383f4a','78838d','bfc2c2'],['713314','d66812','ffaa29']][id-7===8?2:id-7]
  box(a,1,1,14,14);box(b,2,2,12,12)
  if(id===8){for(let i=0;i<9;i++){box(a,2+i%3*4,2+Math.floor(i/3)*4,4,4);box(i%2?d:b,2+i%3*4,2+Math.floor(i/3)*4,3,3)}}
  else {for(let x=3;x<14;x+=4)box(a,x,5,1,9);box(d,2,2,12,3);box(b,5,3,6,1)}
 }else if(id===1){
  line('713618',1,13,10,3);line('fb7726',2,13,9,2);line('ffbb36',6,7,4,3)
  box('318b32',10,1,2,5);box('62c839',11,4,5,2);box('90db48',13,1,2,3)
 }else if(id===16){
  for(let i=0;i<11;i++){box('276e3a',2+i,13-i,2,2);if(i>0&&i<10)box('99cc4e',2+i,12-i,2,2);if(i>1&&i<9)box('f34040',2+i,11-i,2,2)}
  for(let i=0;i<6;i++)box('ff5865',3+i,4,1,6-i)
  box('432534',5,6,1,1);box('432534',7,5,1,1)
 }else if(id===14||id===17){
  if(id===14){line('70695d',2,11,10,3);line('fff8de',3,11,9,2);for(let n of [1,10])box('fff8de',n,11-n+1,4,4)}
  else for(let j=0;j<3;j++){line('5c6471',1+j*2,8+j*3,7,2);line('fafbff',1+j*2,8+j*3,7)}
 }else if(id==='I'){
  box('94551a',4,1,8,14);box('94551a',1,4,14,8);box('ffda5d',3,3,10,10);box('185293',4,4,8,8);box('82d3ff',4,4,8,4);box('fff',7,5,1,4);box('fff',7,8,3,1)
 }else if(id==='X'){
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){let r=Math.hypot(i-7.5,j-7.5);if(r<7.5&&(r>4.8||Math.abs(i-j)<2))box('ee282b',i,j,1,1)}
 }else{
  const [a,b]=id===0?['a57215','ffdb59']:['39742c','8be64c']
  for(let i=0;i<3;i++){let x=i*4+2;box(a,x,2+i%2,3,12);box(b,x,2+i%2,2,10)
   for(let j=0;j<3;j++)box(a,x-1,4+j*3,4,1)}
 }
 return c
}
const moreGlass={"R": ["red", "Красное", "#d73538"], "W": ["white", "Белое", "#e6edf5"], "Y": ["yellow", "Жёлтое", "#f9d239"], "P": ["purple", "Фиолетовое", "#8b41cc"], "M": ["magenta", "Пурпурное", "#c34bc7"], "H": ["pink", "Розовое", "#ef8eba"], "D": ["blue", "Синее", "#334ad2"], "C": ["cyan", "Бирюзовое", "#158795"], "L": ["light_gray", "Светло-серое", "#adb7ba"], "S": ["gray", "Серое", "#5a6064"], "N": ["green", "Зелёное", "#527d28"], "F": ["brown", "Коричневое", "#844d2e"]}
const texNames={I:'item/clock_00',X:'item/barrier',A:'block/orange_stained_glass',B:'block/light_blue_stained_glass',G:'block/lime_stained_glass',K:'block/black_stained_glass'}
for(const [id,[color]] of Object.entries(moreGlass))texNames[id]='block/'+color+'_stained_glass'
const blockIds=['OAK_LOG','COBBLESTONE','PUMPKIN']
goods.forEach(([id],i)=>texNames[i]=(blockIds.includes(id)?'block/':'item/')+id.toLowerCase()+(id==='PUMPKIN'?'_side':''))
const topTexture=name=>name.replace(/_side$/,'')+'_top'
const base='gui/container/generic_54'
let images=new Map()
const chest=$('.ms-screen'),bg=document.createElement('canvas')
bg.className='container-skin';bg.setAttribute('aria-hidden','true');chest.prepend(bg)
function paintChest(){
 const source=images.get(base),rows=layout.length/9,H=114+rows*18
 const scale=source?source.width/256:1
 bg.width=176*scale;bg.height=H*scale
 const g=bg.getContext('2d')
 g.imageSmoothingEnabled=false
 chest.style.aspectRatio='176/'+H
 chest.style.setProperty('--rows',rows)
 if(source){
  const cut=(y,h,to)=>g.drawImage(source,0,y*scale,176*scale,h*scale,0,to*scale,176*scale,h*scale)
  cut(0,17+rows*18,0);cut(126,96,17+rows*18)
  return
 }
 const box=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 box('#171717',2,0,172,H);box('#171717',0,2,176,H-4);box('#171717',1,1,174,H-2)
 box('#565656',2,2,172,H-4);box('#565656',1,3,174,H-6)
 box('#fff',3,1,170,H-4);box('#fff',1,3,172,H-6);box('#fff',2,2,171,H-5)
 box('#c6c6c6',3,3,170,H-6);box('#565656',3,H-2,170,1)
 for(let row=0;row<rows+4;row++)for(let col=0;col<9;col++){
  const x=7+col*18,y=17+row*18+(row>=rows?13:0)+(row===rows+3?4:0)
  box('#373737',x,y,18,18);box('#fff',x+1,y+1,17,17);box('#8b8b8b',x+1,y+1,16,16)
 }
}
function picture(id){
 const name=texNames[id],image=images.get(name)
 if(!image)return typeof id==='string'&&id!=='I'&&id!=='X'?null:sprite(id)
 const c=document.createElement('canvas'),s=name.startsWith('block/')&&typeof id==='number'?64:16,g=c.getContext('2d')
 c.width=c.height=s
 g.imageSmoothingEnabled=false
 if(typeof id==='number'&&name.startsWith('block/')){
  const face=(map,tex,shade)=>{
   g.setTransform(...map);g.drawImage(tex,0,0,s,s)
   g.fillStyle='rgba(0,0,0,'+shade+')';g.fillRect(0,0,s,s)
  }
  face([.44,.22,-.44,.22,s*.5,0],images.get(topTexture(name))||image,0)
  face([.44,.22,0,.54,s*.06,s*.22],image,.17)
  face([.44,-.22,0,.54,s*.5,s*.44],image,.34)
 }else g.drawImage(image,0,0,s,s)
 return c
}
// Use versioned, externally hosted images for browser preview only.
// Refresh just the canvases so delayed images cannot reset edits or keyboard focus.
const roots=[
 'https://assets.mcasset.cloud/1.21.4',
 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.21.4'
]
function requestImage(url){
 return new Promise((resolve,reject)=>{
  const img=new Image()
  const timer=setTimeout(()=>{img.src='';reject()},5500)
  img.crossOrigin='anonymous'
  img.referrerPolicy='no-referrer'
  img.onload=()=>{clearTimeout(timer);resolve(img)}
  img.onerror=()=>{clearTimeout(timer);reject()}
  img.src=url
 })
}
async function loadTexture(path){
 for(const root of roots){
  try{
   const img=await requestImage(root+'/assets/minecraft/textures/'+path+'.png')
   if(img.naturalWidth!==img.naturalHeight||img.naturalWidth!==(path===base?256:16))continue
   images.set(path,img)
   break
  }catch{ /* Keep the built-in illustration when both hosts are unavailable. */ }
 }
 if(!images.has(path))return
 if(path===base){paintChest();return}
 for(const node of document.querySelectorAll('[data-art]')){
  const id=isNaN(+node.dataset.art)?node.dataset.art:+node.dataset.art
  if(path!==texNames[id]&&path!==topTexture(texNames[id]))continue
  const canvas=picture(id)
  if(canvas){
   node.querySelector('canvas')?.remove()
   node.prepend(canvas)
   node.dataset.texture='true'
  }
 }
}
function loadVanilla(){
 const paths=new Set([base,texNames.I,texNames.X,texNames.B,texNames.K,...Object.values(texNames),'block/oak_log_top','block/pumpkin_top'])
 Promise.all([...paths].map(loadTexture)).then(()=>{
  chest.dataset.vanilla=images.size===paths.size?'complete':'partial'
  chest.dataset.loaded=images.size;drawVariants()
 })
}
const size=$('#size'),count=$('#mn'),grid=$('.ms-items'),tip=$('#slot-tip')
const themes=[
 [t('Лёд','Ice'),'BK'],[t('Лес','Forest'),'GK'],[t('Янтарь','Amber'),'AK'],[t('Ночь','Night'),'KB'],[t('Чистый','Plain'),'..']
]
const tools={move:t('Перенос','Move'),T:t('Товар','Item'),I:t('Баланс','Balance'),X:t('Выход','Close'),
 B:t('Голубое стекло','Sky glass'),G:t('Лаймовое стекло','Lime glass'),A:t('Оранжевое стекло','Orange glass'),K:t('Чёрное стекло','Black glass'),'.':t('Стереть','Erase')}
for(const [id,[color,ru]] of Object.entries(moreGlass))tools[id]=t(ru+' стекло',color.replaceAll('_',' ')+' glass')
let layout=[],theme=0,tool='move',picked=-1,drag=-1,history=[]
function button(parent,label,click){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=click;parent.append(b);return b
}
themes.forEach(([label,colors],i)=>{
 const b=button($('#themes'),label,()=>{save();theme=i;rebuild()})
 const swatch=document.createElement('i');swatch.className='pane-'+colors[0];b.prepend(swatch)
})
for(const [id,label] of Object.entries(tools)){
 const b=button($('#tools'),label,()=>{tool=id;picked=-1;preview();tip.textContent=label})
 b.dataset.tool=id;b.title=label;b.setAttribute('aria-label',label)
 if('BGAK'.includes(id)||moreGlass[id]){b.textContent='';b.className='pane-'+id;if(moreGlass[id])b.style.setProperty('--tile',moreGlass[id][2])}
}
for(let i=0;i<36;i++)$('.ms-bag').append(document.createElement('i'))
function save(){
 if(!layout.length)return
 history.push({layout:[...layout],theme})
 if(history.length>60)history.shift()
}
function restore(){
 size.value=layout.length/9
 count.max=Math.min(18,layout.length)
 count.value=layout.filter(x=>x==='T').length
 picked=-1;preview()
}
$('#undo').onclick=()=>{
 const state=history.pop()
 if(state){if(state.title!==undefined)$('#mt').value=state.title;layout=state.layout;theme=state.theme;restore()}
}
function rebuild(){
 const h=Number(size.value),len=h*9,[a,b]=themes[theme]?.[1]||[...layout.filter(id=>glassColors[id]),'B','K']
 count.max=Math.min(18,len-2)
 const n=Math.max(1,Math.min(+count.value||1,+count.max))
 layout=Array.from({length:len},(_,i)=>{
  let x=i%9,y=Math.floor(i/9)
  if(theme===1)return (x===0||x===8)?a:((x+y)%2===0?b:'.')
  if(theme===2)return (x===0||x===8||y===0||y===h-1)?((x+y)%2?a:b):'.'
  if(theme===3)return (x===0||x===8)&&(y===0||y===h-1)?b:a
  return y===0||y===h-1?a:x===0||x===8?b:'.'
 })
 const info=h===1?0:h===2?9:4,exit=h<=2?len-1:len-5
 layout[info]='I';layout[exit]='X'
 function score(i){
  const x=i%9,y=Math.floor(i/9)
  return Math.abs(x-4)+Math.abs(y-(h-1)/2)*(theme===1?2:6)
 }
 const free=layout.map((_,i)=>i).filter(i=>i!==info&&i!==exit).sort((a,b)=>score(a)-score(b))
 for(const i of free.slice(0,n))layout[i]='T'
 restore()
}
function swap(i,j){
 if(i===j){picked=-1;preview();return}
 save();[layout[i],layout[j]]=[layout[j],layout[i]]
 picked=-1;preview()
}
function edit(i){
 if(tool==='move'){
  if(picked!==-1)swap(picked,i)
  else {picked=i;preview();tip.textContent=t('Теперь выберите вторую ячейку','Now select another slot')}
 }else{
  save()
  if(tool==='I'||tool==='X'){let old=layout.indexOf(tool);if(old>=0)layout[old]='.'}
  layout[i]=tool
  restore()
 }
 grid.children[i].focus({preventScroll:true});if(picked!==-1)tip.textContent+=' · '+t('Выберите вторую ячейку','Select another slot')
}
size.onchange=count.onchange=()=>{save();rebuild()}
function preview(){
 const n=layout.filter(x=>x==='T').length,minutes=+$('#mi').value
 const valid=form.matches(':valid')&&$('#mt').value.trim()&&n<=rows.length&&n>0&&n===+count.value
 $('.ms [role=alert]').textContent=valid?'':n>rows.length?t('Добавьте товары или уменьшите число мест.','Add more items or reduce the number of offers.'):!n?t('Разместите хотя бы один товар.','Place at least one item.'):t('Проверьте название и числовые поля.','Check the title and numeric fields.')
 $('#ms-form [type=submit]').disabled=!valid
 $('#ms-next').disabled=!valid||rows.length===1
 $('#undo').disabled=!history.length
 $('#ms-name').textContent=$('#mt').value
 $('#ms-name').dataset.label=$('#mt').value
 if(!valid)testing=false
 paintChest();grid.replaceChildren();drawVariants();showTrader()
 ;[...$('#themes').children].forEach((b,i)=>b.setAttribute('aria-pressed',theme===i))
 for(const b of $('#tools').children)b.setAttribute('aria-pressed',tool===b.dataset.tool)
 const seconds=Math.floor(Date.now()/1000),round=Math.floor(seconds/(60*(minutes||1)))+offset
 let k=0
 tip.textContent=t('Цена и назначение ячейки появятся здесь','Slot details and prices appear here')
 layout.forEach((role,i)=>{
  const cell=button(grid,'',e=>testing?simulate(cell,role,e.shiftKey):edit(i))
  cell.className='pane-'+role
  if(moreGlass[role])cell.style.setProperty('--tile',moreGlass[role][2])
  let label=role==='.'?t('Пусто','Empty'):tools[role]
  if(role==='T'){
   const item=rows[(round+k++)%rows.length]
   if(item){cell.dataset.art=item.i;cell.append(picture(item.i));label=names[item.i]+' · +'+item.price+t(' за шт.',' each')}
  }else if(role!=='.'){
   cell.dataset.art=role
   const pic=picture(role)
   if(pic){cell.append(pic);cell.dataset.texture='true'}
  }
  cell.dataset.caption=label; const hint='#'+(i+1)+' · '+label
  cell.setAttribute('aria-label',hint);cell.dataset.detail=hint
  cell.onpointerenter=cell.onfocus=()=>{tip.textContent=hint}
  cell.setAttribute('aria-pressed',picked===i)
  if(testing){
   cell.disabled=!['T','I','X'].includes(role)
   cell.oncontextmenu=e=>{e.preventDefault();simulate(cell,role,true)}
   return
  }
  cell.draggable=true
  cell.ondragstart=e=>{drag=i;e.dataTransfer.setData('text/plain',String(i))}
  cell.ondragover=e=>e.preventDefault()
  cell.ondrop=e=>{e.preventDefault();if(drag>=0)swap(drag,i);drag=-1}
  cell.ondragend=()=>{drag=-1}
 })
 play.disabled=!valid
 startSim();lineRefresh();syncMotion()
 const end=new Date((round+1)*minutes*60000)
 $('#ms-time').textContent=valid?(offset?t('Предпросмотр +','Preview +')+offset+' · ':t('Сейчас · ','Now · '))+t('до ','until ')+end.toLocaleString(t('ru-RU','en-GB'),{dateStyle:'short',timeStyle:'short'})+(n===rows.length?t('. Меняется только порядок.','. Only the order changes.'):''):''
}
$('#ms-next').onclick=()=>{offset=(offset+1)%rows.length;preview()}
form.oninput=e=>{if(e.target===brief||e.target===traderName||e.target===alerts||e.target===lineKey)return;offset=0;preview()}
// Escape YAML line separators and C1 controls in all player-editable strings.
function yamlString(value){
 return JSON.stringify(value).replace(/[\u007f-\u009f\u2028\u2029]/g,x=>'\\u'+x.charCodeAt(0).toString(16).padStart(4,'0'))
}
function shopYaml(){
 const title=yamlString($('#mt').value.trim())
 return ['animation: '+JSON.stringify(motion.value),
 'animation-speed: '+speed.value,'animation-palette: '+JSON.stringify(palette.value),
 'animation-reverse: '+reverse.checked,...proYaml(),...textYaml(),'language: '+$('#ml').value,'title: '+title,'rotation-minutes: '+Number($('#mi').value),
 'layout: "'+layout.join('')+'"','prices:',...rows.map(r=>'  '+goods[r.i][0]+': '+Number(r.price)),...npcYaml()].join('\n')+'\n'
}
form.onsubmit=e=>{
 e.preventDefault();preview()
 if(form.querySelector('[type=submit]').disabled)return
 const yaml=exportAll()
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([yaml],{type:'text/yaml;charset=utf-8'}))
 a.download='config.yml';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
const traderName=$('#npc-name'),alerts=$('#npc-alerts')
// Standard Minecraft formatting codes work with MintSupply's ChatColor parser.
const chatColors=window.mintChatColors={
 '0':'#000000','1':'#0000aa','2':'#00aa00','3':'#00aaaa','4':'#aa0000','5':'#aa00aa','6':'#ffaa00','7':'#aaaaaa','8':'#555555','9':'#5555ff',
 a:'#55ff55',b:'#55ffff',c:'#ff5555',d:'#ff55ff',e:'#ffff55',f:'#ffffff'
}
// Pair each pane with a legible highlight for single-colour and dark menus.
const shades={P:'bd8aff',H:'ffaccf',D:'819dff',C:'46ded3',N:'72d78a',F:'edb788'}
function chatCode(id){
 return shades[id]?'x&'+shades[id].split('').join('&'):textPairs[id][0]
}
const textPairs={B:'bf',G:'ae',A:'6e',K:'7b',R:'c6',W:'f7',Y:'e6',P:'db',
 M:'dc',H:'df',D:'9b',C:'3b',L:'7f',S:'7e',N:'a6',F:'6f'}
function traderTemplates(){
 const counts=new Map()
 for(const id of layout)if(textPairs[id])counts.set(id,(counts.get(id)||0)+1)
 const panes=[...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a))
 // Keep dark filler in the background. Night intentionally uses silver on blue.
 const night=theme===3&&counts.has('K')&&panes.every(id=>'KB'.includes(id))
 const active=night?panes:panes.filter(id=>!'KSL'.includes(id))
 const first=active[0]||panes[0]
 const main=first?chatCode(first):'f',fallback=first?textPairs[first][1]:'e'
 const second=active.map(chatCode).find(code=>code!==main)||fallback
 const name='&'+main+'&l',time='&'+second+'&l{time}',cmd='&'+main+'{command}'
 function lines(click,soon,updated,next){
  return {
   label:name+'{name} &8┃ '+time+' &8┃ '+name+click,
   soon:name+'✦ {name} &8┃ &f'+soon+' '+time,
   updated:name+'✦ {name} &8┃ &f&l'+updated+' '+cmd+' &7· '+next+' '+time
  }
 }
 return {
  ru:lines('ПКМ','Новые товары через','Товары обновлены!','Следующая смена через'),
  en:lines('RMB','New stock in','Stock refreshed!','Next rotation in')
 }
}
function fallbackLine(el,line){
 el.replaceChildren()
 let color=chatColors.f,bold=false
 for(const [index,raw] of line.split(/(&x(?:&[0-9a-f]){6}|&[0-9a-flr])/gi).entries()){
  const part=index%2?raw.toLowerCase():raw
  if(part==='&r'){color=chatColors.f;bold=false;continue}
  if(part==='&l'){bold=true;continue}
  if(index%2&&part.startsWith('&x')){color='#'+part.slice(2).replaceAll('&','');bold=false;continue}
  if(part.startsWith('&')&&chatColors[part[1]]){color=chatColors[part[1]];bold=false;continue}
  if(!part)continue
  const span=document.createElement('span')
  span.style.color=color;span.style.fontWeight=bold?'bold':'normal'
  span.textContent=part;el.append(span)
 }
}
function npcYaml(){
 const enabled=alerts.value!=='off'
 const lines=['npc:','  name: '+JSON.stringify(cleanName()),'  chat: '+enabled,'  warnings: ['+(enabled?alerts.value:'')+']']
 for(const [lang,entries] of Object.entries(activeTemplates())){
  lines.push('  '+lang+':')
  for(const [key,value] of Object.entries(entries))lines.push('    '+key+': '+yamlString(value))
 }
 return lines
}
function cleanName(){
 return traderName.value.replace(/[^\p{L}\p{N} _.-]/gu,'').trim()||(lang()==='ru'?'Скупщик':'Trader')
}
function showTrader(){
 syncPicker()
 const ru=$('#ml').value==='ru'
 const name=cleanName()
 const interval=Math.min(10080,Math.max(1,Math.floor(+$('#mi').value||1)))
 const duration=[Math.floor(interval/60),interval%60,0].map(x=>String(x).padStart(2,'0')).join(':')
 $('#npc-code').textContent=command()+' npc create '+name
 $('#npc-copy').textContent=t('Копировать','Copy')
 $('#npc-soon').hidden=interval<=1||!alerts.value||alerts.value==='off'
 $('#npc-done').hidden=alerts.value==='off'
 const templates=activeTemplates()[ru?'ru':'en']
 for(const [id,key,time] of [['label','label','00:00:59'],['soon','soon','00:01:00'],['done','updated',duration]]){
  const el=$('#npc-'+id)
  el.dataset.line=templates[key].replaceAll('{name}',()=>name).replaceAll('{time}',time).replaceAll('{accent}','&6&l')
  if(!window.refreshGameText)fallbackLine(el,el.dataset.line)
 }
 window.refreshGameText?.()
}
$('#npc-copy').onclick=async()=>{
 const code=$('#npc-code')
 try{await navigator.clipboard.writeText(code.textContent);$('#npc-copy').textContent=t('Скопировано','Copied')}
 catch{const range=document.createRange();range.selectNodeContents(code);getSelection().removeAllRanges();getSelection().addRange(range);$('#npc-copy').textContent=t('Выделено','Selected')}
}
for(const field of [traderName,alerts])field.addEventListener('input',()=>{showTrader();linePreview()})
const brief=$('#brief'),variants=$('#variants'),note=$('#design-note')
const prompts=[
 [t('Рубин','Ruby'),t('Хочу большое меню, с красным цветом, с тёмными акцентами','I want a large red menu with dark accents')],
 [t('Лёд','Ice'),t('Большой сундук «Ледяной рынок», голубая рамка, 7 товаров в центре, баланс сверху, выход справа внизу','Large chest “Ice Market”, sky blue border, 7 items in the center, balance at top, close bottom right')],
 [t('Лес','Forest'),t('27 слотов, зелёная шахматная сетка, 5 товаров в линию, выход снизу','27 slots, green checkerboard, 5 items in a line, exit bottom')],
 [t('Аметист','Amethyst'),t('Фиолетовый магазин с розовыми акцентами, 45 слотов, 5 товаров крестом','Purple shop with pink accents, 45 slots, 5 items in a cross')]
]
for(const [name,text] of prompts)button($('#recipes'),name,()=>{brief.value=text;generate()})
const glassColors={B:'#65baff',G:'#9bd143',A:'#ed9537',K:'#283347'}
for(const [id,[,,color]] of Object.entries(moreGlass))glassColors[id]=color
function drawVariants(){
 const icons=new Map()
 for(const b of variants.children){
  const cells=b.dataset.grid,canvas=b.querySelector('canvas'),g=canvas.getContext('2d')
  g.imageSmoothingEnabled=false
  g.fillStyle='#c6c6c6';g.fillRect(0,0,canvas.width,canvas.height)
  let k=0
  const round=Math.floor(Date.now()/60000/(+$('#mi').value||1))+offset
  for(let i=0;i<cells.length;i++){
   const x=4+i%9*18,y=4+Math.floor(i/9)*18,role=cells[i]
   g.fillStyle='#393939';g.fillRect(x,y,18,18)
   g.fillStyle='#fff';g.fillRect(x+1,y+1,17,17)
   g.fillStyle='#8b8b8b';g.fillRect(x+1,y+1,16,16)
   if(role==='.')continue
   const id=role==='T'?rows[(round+k++)%rows.length]?.i:role
   if(id==null)continue
   if(!icons.has(id))icons.set(id,picture(id))
   const pic=icons.get(id)
   if(pic)g.drawImage(pic,x+1,y+1,16,16)
   else {g.fillStyle=glassColors[id];g.fillRect(x+1,y+1,16,16)}
  }
  b.setAttribute('aria-pressed',String(cells===layout.join('')))
 }
}
function generate(){
 variants.replaceChildren()
 let design
 try{design=window.mintDesign(brief.value,{height:+size.value,count:+count.value,available:rows.length},t)}
 catch(err){note.textContent=err.message;return}
 const {options,n,h,title,labels,palette}=design
 function apply(cells){
  if(n>rows.length){note.textContent=t('Добавьте товары для этой раскладки.','Add items for this layout.');return}
  save()
  if(title){history.at(-1).title=$('#mt').value;$('#mt').value=title}
  theme=design.theme;tool='move';layout=[...cells];restore()
  const summary=[h*9+t(' слотов',' slots'),n+t(' поз.',' offers'),...palette.map(id=>tools[id])]
  note.textContent=summary.join(' · ')
  if(options.length<3)note.textContent+=t('. Ограничения оставили меньше трёх разных раскладок.','. Fewer than three distinct layouts fit these constraints.')
 }
 for(const [i,cells] of options.entries()){
  const b=button(variants,'',()=>apply(cells))
  b.dataset.grid=cells.join('')
  const canvas=document.createElement('canvas');canvas.width=170;canvas.height=18*h+8
  const label=document.createElement('span')
  label.textContent='0'+(i+1)+' / '+labels[i]
  b.append(canvas,label)
 }
 apply(options[0])
}
$('#make-design').onclick=generate
brief.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();generate()}}
// Each inactive shop keeps its validated export alongside its editable state.
const shops=new Map([['main',null]]),picker=$('#shops'),motion=$('#motion')
let shop='main',edits={},testing=false,selected=null,qty=1,balance=0,stock={},receipt=''
const command=()=>'/supply'+(shop==='main'?'':' '+shop)
const fields=['mt','ml','mi','npc-name','npc-alerts','motion','motion-speed','motion-palette','brief']
const premium=new URLSearchParams(location.search).get('pro')==='1'
const terms=[
 ['global-limit',t('Лимит сервера','Server limit'),4096,1,1000000],
 ['player-limit',t('Лимит игрока','Player limit'),512,1,1000000],
 ['floor-percent',t('Минимум цены, %','Price floor, %'),60,10,100],
 ['hot-bonus',t('Спрос, +%','Demand bonus, %'),25,0,100],
 ['level-step',t('Предметов за уровень','Items per level'),1000,1,1000000],
 ['level-bonus',t('Бонус за уровень, %','Bonus per level, %'),2,0,5]
]
if(premium){
 const box=$('#pro-settings')
 box.hidden=false
 $('#studio').textContent='MintSupply Pro · Studio'
 $('.ms-hero').hidden=true
 $('.pro-link').textContent=t('← MintSupply Pro · Вернуться к обзору','← MintSupply Pro · Back to overview')
 const langLink=$('.rm-lang')
 if(langLink)langLink.href+='?pro=1#pro-settings'
 $('#ms-form [type=submit]').textContent=t('Скачать config.yml для Pro ↓','Download Pro config.yml ↓')
 box.innerHTML='<h3>'+t('Экономика лавки','Shop economy')+'</h3><p class="hint">'+t('Лимиты действуют на каждый товар за одну смену. Первый товар получает бонус спроса. Уровень продавца сохраняется между сменами.','Limits apply per item and rotation. The first item earns the demand bonus. Seller levels carry over.')+'</p><div class="pro-fields"></div>'
 const inputs=$('.pro-fields')
 for(const [id,title,value,min,max] of terms){
  const label=document.createElement('label')
  label.textContent=title
  const input=document.createElement('input')
  Object.assign(input,{id,type:'number',value,min,max,required:true})
  label.append(input);inputs.append(label);fields.push(id)
 }
 for(const [id,title,placeholder] of [['permission',t('Доп. право доступа','Extra permission'),'market.vip'],['worlds',t('Миры через запятую','Worlds, comma-separated'),'world, world_nether']]){
  const label=document.createElement('label')
  label.textContent=title
  const input=document.createElement('input')
  Object.assign(input,{id,type:'text',placeholder,maxLength:160})
  label.append(input);inputs.append(label);fields.push(id)
 }
 const help=document.createElement('p');help.className='hint'
 help.textContent=t('Оставьте право и миры пустыми для общего доступа с mintsupply.use. В симуляторе учитываются только ваши поставки. Для применения этих настроек нужен платный JAR Pro.','Leave permission and worlds blank for normal mintsupply.use access. The simulator counts your deliveries only. These settings require the paid Pro JAR.')
 box.append(help)
}
const rules=()=>Object.fromEntries(terms.map(([key])=>[key,Number($('#'+key).value)]))
function proYaml(){
 if(!premium)return []
 const worlds=$('#worlds').value.split(',').map(s=>s.trim()).filter(Boolean)
 return ['pro:',...Object.entries(rules()).map(([key,v])=>'  '+key+': '+v),
  '  permission: '+yamlString($('#permission').value.trim()),'  worlds: '+yamlString(worlds)]
}
const unitsSold=()=>Object.values(stock).reduce((sum,n)=>sum+128-n,0)
function remaining(i){
 if(!premium)return stock[i]
 const cfg=rules()
 return Math.max(0,Math.min(stock[i],Math.min(cfg['global-limit'],cfg['player-limit'])-(128-stock[i])))
}
function demoQuote(i,base,n){
 const hot=grid.querySelector('.pane-T')?.dataset.art===String(i)
 return mintQuote(Number(base),n,128-stock[i],unitsSold(),hot,rules())
}

function capture(){
 const values=Object.fromEntries(fields.map(id=>[id,$('#'+id).value]))
 return structuredClone({values,layout,theme,rows,edits,history,reversed:reverse.checked,yaml:shopYaml()})
}
function syncPicker(){
 const title=shop+' · '+cleanName()
 picker.selectedOptions[0].textContent=title
 $('#open-shop').textContent=command()
 $('#duplicate').disabled=shops.size>=12
 $('#remove-shop').hidden=shop==='main'
}
function switchShop(id){
 shop=id
 const state=structuredClone(shops.get(id))
 for(const field of fields)$('#'+field).value=state.values[field]
 reverse.checked=state.reversed
 rows.splice(0,rows.length,...state.rows)
 layout=state.layout;theme=state.theme;history=state.history;edits=state.edits
 tool='move';drag=-1;variants.replaceChildren();note.textContent=''
 picker.value=id;testing=false;syncPicker();restore();draw()
}
function canLeave(){
 if(!form.reportValidity()||$('#ms-form [type=submit]').disabled){
  picker.value=shop
  if(form.checkValidity())$('.ms [role=alert]').scrollIntoView({block:'center'})
  return false
 }
 shops.set(shop,capture())
 return true
}
picker.add(new Option('main','main'))
picker.onchange=()=>{if(canLeave())switchShop(picker.value)}
$('#duplicate').onclick=()=>{
 if(!canLeave())return
 let n=2
 while(shops.has('shop'+n))n++
 const id='shop'+n,copy=capture()
 copy.values['npc-name']=copy.values['npc-name'].slice(0,27)+' '+n
 copy.history=[]
 shops.set(id,copy);picker.add(new Option(id,id));switchShop(id)
}
$('#remove-shop').onclick=()=>{
 if(shop==='main'||!confirm(t('Удалить копию из конфига? Перед заменой конфига удалите её NPC в игре командой ','Delete this copy? Before replacing the config remove its NPC in game with ')+command()+' npc remove'))return
 shops.delete(shop);picker.remove(picker.selectedIndex);switchShop('main')
}
function exportAll(){
 shops.set(shop,capture())
 let yaml=shops.get('main').yaml
 if(shops.size>1)yaml+='shops:\n'
 for(const [id,state] of shops)if(id!=='main'){
  yaml+='  '+id+':\n'+state.yaml.trimEnd().split('\n').map(l=>'    '+l).join('\n')+'\n'
 }
 return yaml
}

const lineKey=$('#line-key'),lineValue=$('#line-value'),messages={...window.mintMessages}
if(premium)Object.assign(messages,{
 "demand": [
  " &6★ Спрос",
  " &6★ In demand"
 ],
 "limits": [
  "&7Осталось · вам {player} · всего {shop}",
  "&7Left · you {player} · shop {shop}"
 ],
 "level": [
  "&bУровень {level} · +{bonus}%",
  "&bLevel {level} · +{bonus}%"
 ],
 "paused": [
  "Продажи остановлены.",
  "Trading paused."
 ],
 "denied": [
  "Проверьте мир, права и режим игры (выживание или приключения).",
  "Check world, permissions and game mode (Survival or Adventure)."
 ],
 "resumed": [
  "Продажи возобновлены.",
  "Trading resumed."
 ],
 "resolved": [
  "Сверка записана. Деньги и предметы не менялись.",
  "Resolution recorded. No funds or items transferred."
 ],
 "admin-error": [
  "Операция не выполнена. Проверьте журнал.",
  "Action failed. Check the server log."
 ],
 "restricted": [
  "Лавка недоступна в этом мире или нет прав.",
  "Not available in this world or missing permission."
 ],
 "limit": [
  "Лимит исчерпан до следующей смены.",
  "Limit reached until next rotation."
 ],
 "depleted": [
  "Нет доступных предметов или исчерпан лимит.",
  "No available items or limit reached."
 ],
 "requote": [
  "Цена или лимит изменились. Подтвердите заново.",
  "Price or limit changed. Confirm again."
 ],
 "unknown": [
  "Результат оплаты неизвестен. Продажи приостановлены. Свяжитесь с администратором для сверки предметов и баланса.",
  "Payment status unknown. Trading paused. Contact staff to reconcile items and balance."
 ]
})
const lang=()=>$('#ml').value
const npcKeys=['label','soon','updated']
const sampleNames=[t('Имя над NPC','NPC label'),t('Предупреждение','Warning'),t('Смена товаров','Rotation')]
const labelText=(s)=>s.replace(/&x(?:&[a-f0-9]){6}|&[0-9a-flr]/gi,'')
function baseLine(key){
 return npcKeys.includes(key)?traderTemplates()[lang()][key]:messages[key][lang()==='ru'?0:1]
}
function custom(key){return edits[lang()]?.[key]||baseLine(key)}
function activeTemplates(){
 const templates=traderTemplates()
 for(const language of ['ru','en'])for(const key of npcKeys)
  templates[language][key]=(edits[language]?.[key]||templates[language][key]).replaceAll('{command}',command())
 return templates
}
function textYaml(){
 const entries=Object.entries(edits[lang()]||{}).filter(([k])=>Object.hasOwn(messages,k))
 return entries.length?['texts:',...entries.map(([key,value])=>'  '+key+': '+yamlString(value))]:[]
}
function linePreview(){
 const key=lineKey.value
 const sample=custom(key).replaceAll('{name}',cleanName()).replaceAll('{time}','00:04:59').replaceAll('{command}',command()).replaceAll('{accent}','&f&l')
  .replaceAll('{price}','12').replaceAll('{qty}','10').replaceAll('{sum}','120').replaceAll('{balance}','320')
  .replaceAll('{player}','448').replaceAll('{shop}','3072').replaceAll('{bonus}','6').replaceAll('{level}','3')
 fallbackLine($('#sample-line'),sample)
}
function lineRefresh(){
 const current=lineKey.value||'label'
 lineKey.replaceChildren()
 for(const [i,key] of [...npcKeys,...Object.keys(messages)].entries()){
  const label=sampleNames[i]||labelText(baseLine(key))
  lineKey.add(new Option((edits[lang()]?.[key]?'● ':'')+label,key))
 }
 lineKey.value=current
 lineValue.value=custom(current);lineValue.placeholder=baseLine(current)
 linePreview()
}
lineKey.onchange=lineRefresh
lineValue.oninput=e=>{
 e.stopPropagation()
 const key=lineKey.value,dict=edits[lang()]??={}
 if(!lineValue.value.trim()||lineValue.value===baseLine(key))delete dict[key]
 else dict[key]=lineValue.value
 linePreview();showTrader();if(testing)simView()
}
$('#line-reset').onclick=()=>{lineValue.value='';lineValue.dispatchEvent(new Event('input'));lineRefresh()}
for(const code of ['f','7','c','6','e','a','b','9','d','l']){
 const b=button($('#ink'),code==='l'?t('Жирный','Bold'):'',()=>{
  const start=lineValue.selectionStart,end=lineValue.selectionEnd
  const wrap=start!==end
  if(lineValue.value.length+(wrap?4:2)>lineValue.maxLength)return
  lineValue.setRangeText('&'+code+lineValue.value.slice(start,end)+(wrap?'&r':''),start,end,'end');lineValue.focus()
  lineValue.dispatchEvent(new Event('input'))
 })
 if(code!=='l')b.style.background=chatColors[code]
 b.title='&'+code;b.setAttribute('aria-label',b.textContent||b.title)
}

// No real currency or server calls. Model plain item counts and the plugin's quantity bounds.
const sim=$('#sim'),play=$('#try-sale')
function startSim(){
 selected=null;qty=1;balance=0;receipt=''
 stock=Object.fromEntries(goods.map((_,i)=>[i,128]))
 simView()
}
function simBag(){
 let slot=0
 const cells=$('.ms-bag').children
 for(const cell of cells){cell.replaceChildren();delete cell.dataset.art}
 if(!testing)return
 for(const b of grid.querySelectorAll('.pane-T')){
  const id=Number(b.dataset.art)
  for(let n=stock[id];n>0;n-=64){
   const cell=cells[slot++]
   cell.dataset.art=id
   const label=document.createElement('span')
   label.textContent=Math.min(64,n)
   cell.append(picture(id),label)
  }
 }
}
function stepsFocus(d){sim.querySelector('[data-step="'+d+'"]:not(:disabled)')?.focus({preventScroll:true})}
function simView(){
 simBag()
 sim.hidden=!testing
 $('.ms-preview').classList.toggle('testing',testing)
 play.textContent=testing?t('← Редактор','← Edit'):t('▶ Режим игрока','▶ Play test')
 play.setAttribute('aria-pressed',testing)
 if(!testing)return
 if(premium)for(const cell of grid.querySelectorAll('.pane-T')){
  const i=+cell.dataset.art,base=rows.find(row=>row.i===i).price
  const caption=names[i]+' · '+(remaining(i)?'+'+demoQuote(i,base,1).price:t('Лимит','Limit'))
  cell.dataset.caption=caption;cell.setAttribute('aria-label',caption)
  cell.onpointerenter=cell.onfocus=()=>{tip.textContent=caption}
 }
 sim.replaceChildren()
 const row=()=>{const div=document.createElement('div');div.className='sim-row';sim.append(div);return div}
 const say=(parent,line)=>{const el=document.createElement('p');fallbackLine(el,line);parent.append(el)}
 const header=row()
 const total=document.createElement('strong')
 total.textContent=t('Демо · Баланс ','Demo · Balance ')+balance
 header.append(total);button(header,t('Сброс','Reset'),startSim)
 for(const cell of grid.children)cell.setAttribute('aria-pressed',!!selected&&cell.dataset.art===String(selected.i))
 if(receipt)say(sim,receipt)
 if(!selected){
  say(sim,t('Выберите товар в сундуке. На старте у вас по 128 шт. каждого ресурса. Продажи учебные.','Pick an item in the chest. You start with 128 of each. No real money is exchanged.'))
  return
 }
 const {i}=selected,available=remaining(i)
 const offer=premium?demoQuote(i,selected.price,qty):null
 const price=offer?.price??Number(selected.price),amount=qty*price
 if(offer)say(sim,t('Уровень ','Level ')+offer.level+' · +'+offer.bonus+'%')
 const detail=row()
 detail.append(picture(i),document.createTextNode(names[i]+' · '+labelText(custom('available'))+available))
 say(sim,custom('price').replaceAll('{price}',price))
 const steps=row()
 for(const d of [-64,-10,-1,1,10,64]){
  const b=button(steps,(d>0?'+':'')+d,()=>{qty=Math.min(available,Math.max(1,qty+d));simView();stepsFocus(d)})
  b.dataset.step=d
  b.disabled=d>0?qty===available:qty===1
 }
 const choices=row()
 button(choices,labelText(custom('back')),()=>{selected=null;simView()})
 button(choices,labelText(custom('all'))+available,()=>{qty=available;simView()})
 const pay=button(row(),labelText(custom('sell'))+qty+' · +'+amount,()=>{
  if(!testing||!selected||selected.i!==i||qty>remaining(i)||qty<1)return
  stock[i]-=qty;balance+=amount
  receipt=custom('prefix')+custom('sold').replaceAll('{qty}',qty).replaceAll('{sum}',amount).replaceAll('{balance}',balance)
  selected=null;simView()
  chest.scrollIntoView({block:'nearest'})
 })
 pay.className='pay'
}
function simulate(cell,role,all){
 receipt='';selected=null
 if(role==='X'){play.click();return}
 if(role==='T'){
  const i=+cell.dataset.art
  if(!remaining(i))receipt=stock[i]?t('Лимит исчерпан','Limit reached'):custom('empty')
  else{selected=rows.find(r=>r.i===i);qty=all?remaining(i):1}
 }
 if(role==='I')receipt=custom('funds')+balance
 simView()
 if(selected)sim.scrollIntoView({block:'nearest'})
}
play.onclick=()=>{
 if(!testing&&$('#ms-form [type=submit]').disabled){form.reportValidity();return}
 testing=!testing;preview()
}

// The modal previews a draft; only Apply changes the current trader.
const panel=$('#motion-panel'),motionOpen=$('#motion-open'),speed=$('#motion-speed'),
 palette=$('#motion-palette'),reverse=$('#motion-reverse'),seek=$('#motion-seek'),
 transport=$('#motion-play'),sample=$('#motion-chest')
const modes={
 orbit:[t('Орбита','Orbit'),t('Один световой след огибает рамку и уходит внутрь.','One trail circles the border and spirals inward.')],
 duet:[t('Дуэт','Duet'),t('Два огонька движутся по контуру на равном расстоянии.','Two trails chase each other around the rim.')],
 wave:[t('Прибой','Surf'),t('Гребень волны пересекает меню по диагонали.','A rolling crest sweeps diagonally across the menu.')],
 pulse:[t('Эхо','Echo'),t('Цвет расходится от центра к углам.','A ring of colour travels from the centre to the corners.')],
 rain:[t('Ливень','Rain'),t('Короткие струи стекают по стеклу вразнобой.','Staggered streaks run down the glass.')],
 aurora:[t('Сияние','Aurora'),t('Цветные полосы непрерывно переливаются по всей рамке.','Bands of colour drift across every pane.')],
 off:[t('Статика','Static'),t('Стекло сохранит исходный цвет.','The original glass stays in place.')]
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const mini='BBBBIBBBBK.TTTTT.KBBBBXBBBB'.split('')
let paused=reduced.matches,draft='orbit',clock=0,timer,active,thumb,previews={},visible=true
const icons=new Map()
function art(id){
 const tex=images.get(texNames[id])
 if(tex)return tex
 if(!icons.has(id))icons.set(id,picture(id))
 return icons.get(id)
}
function miniGrid(canvas,track,index){
 const ctx=canvas.getContext('2d'),cells=track.frames[index%track.frames.length]
 ctx.clearRect(0,0,99,33)
 for(let i=0;i<27;i++){
  const id=cells[i],x=i%9*11,y=Math.floor(i/9)*11
  if(glassColors[id]){
   ctx.fillStyle=glassColors[id];ctx.fillRect(x,y,10,10)
   ctx.fillStyle='#ffffff42';ctx.fillRect(x,y,10,1)
  }else if(id!=='.'){
   ctx.fillStyle='#54708e';ctx.fillRect(x+3,y+3,4,4)
  }
 }
}
function drawMotion(){
 const track=previews[draft],frame=clock%track.frames.length
 const g=sample.getContext('2d')
 g.imageSmoothingEnabled=false
 const scale=bg.width/176,cut=sample.height-4
 g.clearRect(0,0,176,sample.height)
 g.drawImage(bg,0,0,bg.width,cut*scale,0,0,176,cut)
 g.drawImage(bg,0,bg.height-4*scale,bg.width,4*scale,0,cut,176,4)
 const title=$('#ms-name canvas')
 if(title)g.drawImage(title,8,2,Math.min(title.width,160),13)
 else{g.fillStyle='#404040';g.font='9px monospace';g.fillText($('#mt').value,8,12,160)}
 track.frames[frame].forEach((role,i)=>{
  if(role==='.')return
  const x=8+i%9*18,y=18+Math.floor(i/9)*18
  const pic=role==='T'?grid.children[i].querySelector('canvas'):art(role)
  if(pic)g.drawImage(pic,x,y,16,16)
  else {g.fillStyle=glassColors[role];g.fillRect(x,y,16,16)}
 })
 seek.value=frame
 $('#motion-frame').textContent=(frame+1)+' / '+track.frames.length
 for(const c of panel.querySelectorAll('[data-mode] canvas')){
  const mode=c.parentNode.dataset.mode
  miniGrid(c,previews[mode].mini,clock)
 }
}
function renderGlass(){
 const frame=active.frames[clock%active.frames.length]
 for(const i of active.slots){
  const cell=grid.children[i],id=frame[i]
  if(cell.dataset.art===id)continue
  cell.dataset.art=id
  cell.style.setProperty('--tile',glassColors[id])
  const pic=art(id)
  let c=cell.querySelector('canvas')
  if(!pic){c?.remove();delete cell.dataset.texture;continue}
  if(!c){c=document.createElement('canvas');c.width=c.height=16;cell.append(c)}
  const g=c.getContext('2d')
  g.clearRect(0,0,16,16);g.drawImage(pic,0,0,16,16)
  cell.dataset.texture='true'
 }
 miniGrid(motionOpen.firstChild,thumb,clock)
}
function schedule(){
 clearTimeout(timer)
 if(document.hidden||paused||(!panel.open&&(!visible||motion.value==='off'||!active.slots.length)))return
 timer=setTimeout(()=>{
  clock++
  if(panel.open)drawMotion()
  else renderGlass()
  schedule()
 },50*Number(speed.value))
}
function compileTrack(cells,mode){
 return MintMotion.compile(cells,mode,palette.value,reverse.checked)
}
function syncMotion(){
 clock=0
 active=compileTrack(layout,motion.value)
 thumb=MintMotion.compile(mini,motion.value,Object.keys(MintMotion.palettes).find(k=>MintMotion.palettes[k]===active.colors),reverse.checked)
 motionOpen.querySelector('b').textContent=modes[motion.value][0]
 renderGlass();schedule()
}
function transportState(){
 transport.textContent=paused?'▶':'Ⅱ'
 transport.setAttribute('aria-label',paused?t('Воспроизвести','Play'):t('Пауза','Pause'))
 schedule()
}
function selectMode(id){
 draft=id;clock=0
 const track=previews[id]
 for(const b of panel.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===id)
 $('#motion-name').textContent=modes[id][0]
 const still=track.frames.every(f=>f.join('')===track.frames[0].join(''))
 $('#motion-caption').textContent=id!=='off'&&still?
  t('Добавьте больше стекла в меню, чтобы увидеть движение.','Add more glass panes to see motion.'):modes[id][1]
 $('#motion-swatches').replaceChildren(...Array.from(track.colors,c=>{
  const swatch=document.createElement('i');swatch.style.background=glassColors[c];return swatch
 }))
 seek.max=track.frames.length-1;seek.disabled=still
 drawMotion();transportState()
}
function createTracks(){
 for(const id of Object.keys(modes)){
  const track=compileTrack(layout,id)
  // Miniatures use a consistent 3-row sample in the actual menu palette.
  const pal=Object.keys(MintMotion.palettes).find(k=>MintMotion.palettes[k]===track.colors)
  track.mini=MintMotion.compile(mini,id,pal,reverse.checked)
  previews[id]=track
 }
 selectMode(draft)
}
for(const [id,[name]] of Object.entries(modes)){
 const b=id==='off'?panel.querySelector('[data-mode=off]'):button($('#motion-choices'),name,()=>selectMode(id))
 b.dataset.mode=id
 if(id==='off'){b.onclick=()=>selectMode(id);continue}
 const c=document.createElement('canvas');c.width=99;c.height=33;c.setAttribute('aria-hidden','true');b.prepend(c)
}
let originalMotion
motionOpen.onclick=()=>{
 originalMotion=[speed.value,palette.value,reverse.checked]
 draft=motion.value;sample.width=176;sample.height=24+layout.length/9*18
 panel.showModal();panel.scrollTop=0;$('.motion-body').scrollTop=0
 createTracks()
}
function finishMotion(apply){
 if(apply)motion.value=draft
 else [speed.value,palette.value,reverse.checked]=originalMotion
 paused=reduced.matches;panel.close();syncMotion();motionOpen.focus({preventScroll:true})
}
$('#motion-cancel').onclick=()=>finishMotion(false)
panel.oncancel=e=>{e.preventDefault();finishMotion(false)}
$('#motion-done').onclick=()=>finishMotion(true)
palette.onchange=reverse.onchange=createTracks
speed.onchange=schedule
seek.oninput=()=>{paused=true;clock=Number(seek.value);drawMotion();transportState()}
transport.onclick=()=>{paused=!paused;transportState()}
reduced.onchange=()=>{paused=reduced.matches;transportState()}
document.addEventListener('visibilitychange',schedule)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(chest)

function openDemo(){
 if(play.disabled){form.reportValidity();$('.ms [role=alert]').scrollIntoView({block:'center'});return}
 if(!testing)play.click()
 play.focus({preventScroll:true})
 $('#player').scrollIntoView({block:'start'})
}
$('#start-play').onclick=e=>{e.preventDefault();openDemo()}
rebuild();draw();loadVanilla()
if(new URLSearchParams(location.search).get('demo')==='ruby'){
 brief.value=prompts[0][1];generate()
}
if(location.hash==='#player')openDemo()
if(location.hash==='#animations'){
 $('#player').scrollIntoView({block:'start'})
 motionOpen.click()
}
})()
