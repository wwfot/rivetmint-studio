(() => {
 const panel=document.querySelector('.draft10')
 const t=(ru,en)=>document.documentElement.lang==='ru'?ru:en
 const find=s=>panel.querySelector(s)
 const note=find('#note10'),manual=find('[readonly]'),status=find('output')
 const attach=find('.att10'),check=find('input')
 const portal=window.RMPortal
 const serverExample=note.placeholder
 function example(){
  const groups=new Set(portal.chosen().map(s=>s.group))
  const scene=document.querySelector('[data-world]').dataset.world
  note.placeholder=groups.size>1
   ?t('Например, запускаем сервер и хотим связать игровой профиль с магазином на сайте.','For example, we want to link player profiles to our web store.')
   :groups.has('biz')||(!groups.size&&scene==='biz')
    ?t('Например, открываем студию йоги. Нужен сайт с расписанием и записью на занятия.','For example, we need a yoga studio website with a class schedule and online booking.')
    :serverExample
 }
 document.addEventListener('rm:direction',example)
 const local=t('Форма откроется в новой вкладке. Перед отправкой можно всё изменить.','Review and edit in a new tab before submitting.')
 function reset(){
  manual.hidden=true
  manual.value=''
  example()
  attach.hidden=!portal.chosen().length
  find('[data-panel]').textContent=RM8.price(true)
  status.textContent=local
 }
 function message(){
  const job=note.value.trim()
  const estimate=!attach.hidden&&check.checked
  if(!job&&!estimate){
   status.textContent=t('Опишите задачу или выберите услуги для сметы.','Describe your project or select services for an estimate.')
   note.focus()
   return ''
  }
  return [t('Привет, RivetMint! Хочу обсудить проект.','Hello RivetMint! I’d like to discuss a project.'),job,estimate?RM8.text():''].filter(Boolean).join('\n\n')
 }
 find('[data-review]').onclick=()=>{
  const text=message().replace(/\n+https:\/\/discord\.gg\/\w+$/,'')
  if(text)rmReview(text,s=>status.textContent=s)
 }
 find('[data-copybrief]').onclick=async()=>{
  const text=message()
  if(!text)return
  try{
   await navigator.clipboard.writeText(text)
   status.textContent=text.length>2000?t('Скопировано. Для Discord разделите текст или приложите TXT.','Copied. Split the message or attach the TXT in Discord.'):t('Скопировано. Вставьте бриф в сообщение в Discord.','Copied. Paste the brief into a Discord message.')
  }catch{
   status.textContent=t('Скопируйте выделенный текст вручную.','Copy the selected text manually.')
   manual.value=text;manual.hidden=false;manual.focus();manual.select()
  }
 }
 find('[data-getfile]').onclick=()=>{
  const text=message()
  if(!text)return
  const link=document.createElement('a')
  link.download='RivetMint-brief.txt'
  link.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  status.textContent=t('Приложите файл к сообщению в Discord.','Attach the file to your Discord message.')
 }
 window.addEventListener('rmchange',reset)
 document.addEventListener('click',e=>{if(e.target.closest('[data-currency]'))reset()})
 panel.addEventListener('input',reset)
 panel.hidden=false
 reset()
 if(location.hash==='#brief'&&!portal.panel.open)portal.open('contact',document.querySelector('.invite10 a'))
})()
