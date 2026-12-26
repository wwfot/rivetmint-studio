// Display the Java Edition bitmap font in the browser preview only.
(()=>{
'use strict'
const roots=[
 'https://assets.mcasset.cloud/1.21.4/assets/minecraft/',
 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.21.4/assets/minecraft/'
]
const glyphs=new Map(),painted=new Map()
async function read(path,png=false){
 for(const host of roots){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000)
  try{
   const r=await fetch(host+path,{signal:controller.signal,referrerPolicy:'no-referrer'})
   if(!r.ok)continue
   if(!png)return await r.json()
   return await createImageBitmap(await r.blob())
  }catch{}finally{clearTimeout(timer)}
 }
 throw Error('Font resource unavailable')
}
function canvas(width,height){
 const c=document.createElement('canvas')
 c.width=width;c.height=height
 return c
}
async function load(){
 const names=['nonlatin_european','accented','ascii']
 const [font,...sheets]=await Promise.all([read('font/include/default.json'),...names.map(n=>read('textures/font/'+n+'.png',true))])
 for(const spec of font.providers){
  const img=sheets[names.findIndex(n=>spec.file==='minecraft:font/'+n+'.png')]
  if(!img)continue
  const w=img.width/Array.from(spec.chars[0]).length,h=img.height/spec.chars.length
  if(!Number.isInteger(w)||w<1||w>16||h!==(spec.height||8))throw Error('Unexpected glyph size '+spec.file+' '+w+' '+h)
  const c=canvas(img.width,img.height),g=c.getContext('2d')
  g.drawImage(img,0,0)
  const pixels=g.getImageData(0,0,c.width,c.height).data
  spec.chars.forEach((row,j)=>Array.from(row).forEach((ch,i)=>{
   if(ch==='\0'||ch===' '||glyphs.has(ch))return
   let ink=0
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(pixels[4*((j*h+y)*img.width+i*w+x)+3])ink=Math.max(ink,x+1)
   }
   if(ink)glyphs.set(ch,{img,x:i*w,y:j*h,w:ink,h,dy:7-spec.ascent})
  }))
 }
 if(!['A','а','ё','0','Щ'].every(ch=>glyphs.has(ch)))throw Error('Incomplete font')
}
function character(ch,bold,color){
 const key=ch+Number(bold)+color
 if(painted.has(key))return painted.get(key)
 const part=glyphs.get(ch),extra=bold?1:0
 const width=ch===' '?4:(part?.w??(ch==='┃'?2:7))+1+extra
 const c=canvas(width,13),g=c.getContext('2d')
 g.fillStyle=color
 for(let x=0;x<=extra;x++){
  if(part)g.drawImage(part.img,part.x,part.y,part.w,part.h,x,3+part.dy,part.w,part.h)
  else if(ch==='┃')g.fillRect(x,3,1,8)
  else if(ch==='✦'){
   for(let j=0;j<7;j++){
    const r=[0,0,1,3,1,0,0][j]
    g.fillRect(x+3-r,3+j,2*r+1,1)
   }
  }else if(ch!==' '){g.font='9px monospace';g.fillText(ch,x,10,7)}
 }
 g.globalCompositeOperation='source-in';g.fillRect(0,0,width,13)
 if(painted.size>2000)painted.clear()
 painted.set(key,c)
 return c
}
function draw(el,text,{shadow=true,limit=Infinity,scale=2,wrap=false}={}){
 const lines=[[]],words=[]
 let word=[],color=shadow?'#ffffff':'#404040',bold=false
 const colors=window.mintChatColors
 const plain=text.replace(/&x(?:&[0-9a-f]){6}|&[0-9a-flr]/gi,'')
 for(const raw of text.match(/&x(?:&[0-9a-f]){6}|&[0-9a-flr]|./giu)||[]){
  const token=raw.startsWith('&')?raw.toLowerCase():raw
  if(token.startsWith('&x')){color='#'+token.slice(2).replaceAll('&','');bold=false}
  else if(token.length===2&&token[0]==='&'){
   if(token==='&r'){bold=false;color=shadow?'#ffffff':'#404040'}
   else if(token==='&l')bold=true
   else{bold=false;color=colors[token[1]]}
  }else if(token===' '){if(word.length)words.push(word);word=[]}
  else word.push(character(token,bold,color))
 }
 if(word.length)words.push(word)
 const gap=character(' ',false,'#fff')
 const length=items=>items.reduce((sum,c)=>sum+c.width,0)
 // Keep countdowns attached to the preceding word and separators inside phrases.
 const labels=plain.split(' ').filter(Boolean)
 if(el.id==='npc-label'){
  const total=words.reduce((n,w)=>n+length(w)+4,-4)
  if(total*scale>limit&&total*1.35<=limit)scale=limit/total
 }
 const budget=Math.floor(limit/scale+0.001)
 for(let i=words.length-1;i>0;i--){
  if(!/^(?:ПКМ|RMB|┃|·|\d{2,3}:\d{2}:\d{2})$/.test(labels[i]))continue
  const joined=[...words[i-1],gap,...words[i]]
  if(length(joined)<=budget)words.splice(i-1,2,joined)
 }
 let line=lines[0],x=0
 for(const group of words){
  const required=length(group)
  if(wrap&&x&&required<=budget&&x+4+required>budget){line=[];lines.push(line);x=0}
  if(x){line.push(gap);x+=4}
  for(const glyph of group){
   if(wrap&&x+glyph.width>budget){line=[];lines.push(line);x=0}
   line.push(glyph);x+=glyph.width
  }
 }
 const w=Math.max(1,...lines.map(length)),c=canvas(w,13+(lines.length-1)*12),g=c.getContext('2d')
 for(const [j,glyphLine] of lines.entries()){
  let pos=0
  for(const glyph of glyphLine){
   if(shadow)g.drawImage(glyph,pos+1,12*j+1)
   pos+=glyph.width
  }
 }
 if(shadow){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(0,0,0,.75)';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over'}
 lines.forEach((glyphLine,j)=>{
  let pos=0
  for(const glyph of glyphLine){g.drawImage(glyph,pos,j*12);pos+=glyph.width}
 })
 c.className='game-type'
 c.style.width= Math.min(w*scale,limit)+'px'
 c.setAttribute('aria-hidden','true')
 const accessible=document.createElement('span')
 accessible.className='mc-copy';accessible.textContent=plain
 el.replaceChildren(c,accessible)
}
function render(){
 const chat=document.querySelector('.chat-sample'),screen=document.querySelector('.ms-screen')
 if(!chat||!screen)return
 const ratio=window.devicePixelRatio||1
 const chatSize=Math.round((chat.clientWidth>=490?2.3:chat.clientWidth<320?1.7:2)*ratio)/ratio
 for(const el of chat.children){
  if(el.hidden||!el.dataset.line)continue
  const style=getComputedStyle(el)
  const limit=el.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)
  if(limit>0)draw(el,el.dataset.line,{limit,scale:chatSize,wrap:true})
 }
 const scale=screen.clientWidth/176
 for(const el of screen.querySelectorAll('#ms-name,.bag')){
  if(!el.dataset.label)el.dataset.label=el.textContent
  draw(el,el.dataset.label,{shadow:false,limit:160*scale,scale})
 }
}
function init(){
 document.documentElement.classList.add('vanilla-text')
 window.refreshGameText=render
 const observer=new ResizeObserver(render)
 for(const el of document.querySelectorAll('.ms-screen,.chat-sample'))observer.observe(el)
 render()
}
load().then(()=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init()).catch(err=>{console.warn(String(err))
 document.documentElement.classList.add('font-fallback')
})
})()
