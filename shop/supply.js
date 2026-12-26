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
  div.className='ms-row'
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
  list.append(div)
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
function preview(){
 const count=+$('#mn').value,minutes=+$('#mi').value
 const valid=form.matches(':valid')&&$('#mt').value.trim()&&count<=rows.length
 $('.ms [role=alert]').textContent=valid?'':count>rows.length?t('Добавьте товары или уменьшите число мест.','Add more items or reduce the number of offers.'):t('Проверьте название и числовые поля.','Check the title and numeric fields.')
 $('#ms-form [type=submit]').disabled=!valid
 $('#ms-next').disabled=!valid||rows.length===1
 $('#ms-name').textContent=$('#mt').value
 $('.ms-items').replaceChildren();$('#ms-rate').textContent=$('#ms-time').textContent=''
 if(!valid)return
 const seconds=Math.floor(Date.now()/1000),round=Math.floor(seconds/(60*minutes))+offset
 for(let n=0;n<count;n++){
  const row=rows[(round+n)%rows.length],box=document.createElement('div'),b=document.createElement('b')
  box.textContent=names[row.i];b.textContent='+'+row.price;box.append(b);$('.ms-items').append(box)
 }
 $('#ms-rate').textContent=t('Изумруд','Emerald')+' · '+$('#mc').value
 const end=new Date((round+1)*minutes*60000)
 $('#ms-time').textContent=(offset?t('Предпросмотр +','Preview +')+offset+' · ':t('Сейчас · ','Now · '))+t('до ','until ')+end.toLocaleString(t('ru-RU','en-GB'),{dateStyle:'short',timeStyle:'short'})+(count===rows.length?t('. Меняется только порядок.','. Only the order changes.'):'')
}
$('#ms-next').onclick=()=>{offset=(offset+1)%rows.length;preview()}
form.oninput=()=>{offset=0;preview()}
form.onsubmit=e=>{
 e.preventDefault();preview()
 if(form.querySelector('[type=submit]').disabled)return
 const title=JSON.stringify($('#mt').value.trim()).replace(/[\u007f-\u009f\u2028\u2029]/g,x=>'\\u'+x.charCodeAt(0).toString(16).padStart(4,'0'))
 const yaml=['language: '+$('#ml').value,'title: '+title,'rotation-minutes: '+Number($('#mi').value),
 'slots: '+Number($('#mn').value),'emerald-cost: '+Number($('#mc').value),'prices:',
 ...rows.map(r=>'  '+goods[r.i][0]+': '+Number(r.price))].join('\n')+'\n'
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([yaml],{type:'text/yaml;charset=utf-8'}))
 a.download='config.yml';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
draw()
})()
