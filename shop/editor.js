(()=>{
'use strict'
const ru=document.documentElement.lang==='ru', t=(a,b)=>ru?a:b, lang=ru?'ru':'en'
const root=document.querySelector('#mint-form')
const configs={
 welcome:{name:'MintWelcome',key:'welcome',value:t('&aДобро пожаловать, &f{player}&a! &7Приятной игры.','&aWelcome, &f{player}&a! &7Enjoy your stay.')},
 links:{name:'MintLinks',key:'header',value:t('&aСсылки сообщества','&aCommunity links'),label:'Minecraft',url:'https://www.minecraft.net/'},
 coords:{name:'MintCoords',key:'coordinates',value:t('&aМир: &f{world}','&aWorld: &f{world}')+' &8| &aX: &f{x} &aY: &f{y} &aZ: &f{z}'}
}
root.innerHTML='<label>'+t('Плагин','Plugin')+'<select></select></label><form></form>'
const select=root.querySelector('select'), form=root.querySelector('form')
for(const [id,c] of Object.entries(configs))select.add(new Option(c.name,id))
const colors='000000 0000aa 00aa00 00aaaa aa0000 aa00aa ffaa00 aaaaaa 555555 5555ff 55ff55 55ffff ff5555 ff55ff ffff55 ffffff'.split(' ')
const sample={player:'Alex',world:'world',x:142,y:68,z:-51}
function render(){
 const id=select.value,c=configs[id]
 document.querySelector('#file-guide').textContent=t('После первого запуска остановите сервер, замените ','After the first launch, stop the server, replace ')+'plugins/'+c.name+'/config.yml'+t(' и снова запустите сервер.',' and start it again.')
 form.replaceChildren()
 function field(key,title,type='text'){
  const label=document.createElement('label'),input=document.createElement(key==='value'?'textarea':'input')
  label.textContent=title
  if(key==='value')input.rows=3
  else input.type=type
  Object.assign(input,{required:true,value:c[key],maxLength:512})
  const validate=()=>{
   c[key]=input.value
   input.setCustomValidity(!input.value.trim()||type==='url'&&!/^https?:\/\/[^/\s]+/i.test(input.value)?t('Проверьте значение. Для ссылки нужен HTTP или HTTPS.','Enter a value. URLs must use HTTP or HTTPS.'):'')
  }
  validate()
  input.oninput=()=>{validate();preview()}
  label.append(input);form.append(label)
 }
 field('value',t('Сообщение','Message')+({welcome:' · {player}',coords:' · {world} {x} {y} {z}',links:''})[id])
 if(id==='links'){field('label',t('Название ссылки','Link label'));field('url','URL','url')}
 const out=document.createElement('output'),submit=document.createElement('button')
 submit.className='rm-primary'
 submit.textContent=t('Скачать config.yml ↓','Download config.yml ↓')
 out.setAttribute('aria-label',t('Пример сообщения','Message preview'))
 function preview(){
  out.replaceChildren()
  const msg=c.value.replace(/\{(player|world|x|y|z)\}/g,(_,k)=>sample[k])+(id==='links'?'\n&f'+c.label:'')
  let color='#ffffff'
  for(const part of msg.split(/(&[0-9a-fr])/i)){
   if(/^&[0-9a-fr]$/i.test(part)){color='#'+(colors[parseInt(part[1],16)]||'ffffff');continue}
   const span=document.createElement('span')
   span.style.color=color;span.textContent=part;out.append(span)
  }
 }
 form.append(out,submit);preview()
 form.onsubmit=e=>{
  e.preventDefault()
  const quote=s=>JSON.stringify(s).replace(/[\u007f-\u009f\u2028\u2029]/g,x=>'\\u'+x.charCodeAt(0).toString(16).padStart(4,'0'))
  let yaml='language: '+lang+'\n'
  if(id==='welcome')yaml+='on-join: true\n'
  if(id==='links')yaml+='links:\n  - label: '+quote(c.label)+'\n    url: '+quote(c.url)+'\n'
  yaml+='messages:\n  '+lang+':\n    '+c.key+': '+quote(c.value)+'\n'
  if(id==='links')yaml+='    empty: '+quote(t('&7Ссылок пока нет.','&7No community links yet.'))+'\n'
  else yaml+='    player-only: '+quote(t('Команда /'+id+' доступна только игрокам.','Only players can use /'+id+'.'))+'\n'
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([yaml],{type:'text/yaml;charset=utf-8'}))
  a.download='config.yml';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }
}
select.onchange=render
for(const link of document.querySelectorAll('[data-edit]'))link.onclick=()=>{select.value=link.dataset.edit;render();select.focus({preventScroll:true})}
render()
})()
