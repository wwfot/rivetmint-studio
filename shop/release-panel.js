(()=>{
 'use strict'
 const ru=document.documentElement.lang==='ru', t=(a,b)=>ru?a:b
 const names={supply:'MintSupply',coords:'MintCoords',welcome:'MintWelcome',links:'MintLinks'}
 const dialog=document.createElement('dialog')
 dialog.id='rm-release'
 dialog.setAttribute('aria-labelledby','rel-name')
 dialog.innerHTML=`
  <header><h2 id="rel-name"></h2><button autofocus aria-label="${t('Закрыть','Close')}">×</button></header>
  <div class="rel-body"></div>`
 document.body.append(dialog)
 const body=dialog.querySelector('.rel-body')
 const find=s=>dialog.querySelector(s)
 find('button').onclick=()=>dialog.close()
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 })
 let generation=0
 dialog.addEventListener('close',()=>{if(!dialog.open){generation++;body.replaceChildren()}})
 const create=(parent,tag,text='',cls='')=>{
  const node=document.createElement(tag)
  node.className=cls
  node.textContent=text
  parent.append(node)
  return node
 }
 function checksum(container,row){
  const block=create(container,'details')
  create(block,'summary',t('Проверить ZIP по SHA-256','Verify ZIP with SHA-256'))
  create(block,'p',t('Выберите скачанный ZIP. Проверка выполняется в браузере, файл остаётся на устройстве.','Choose your downloaded ZIP. Verification runs in your browser and the file stays on this device.'))
  const code=create(block,'code',row.sha256)
  const buttons=create(block,'div','','rel-tools')
  const label=create(buttons,'label',t('Выбрать ZIP','Choose ZIP'))
  const upload=create(label,'input')
  upload.type='file'
  upload.accept='.zip'
  const copy=create(buttons,'button',t('Копировать SHA-256','Copy SHA-256'))
  const status=create(block,'output')
  status.setAttribute('role','status')
  copy.onclick=async()=>{
   try{
    await navigator.clipboard.writeText(code.textContent)
    status.textContent=t('Контрольная сумма скопирована.','Checksum copied.')
   }catch{
    const range=document.createRange()
    range.selectNodeContents(code)
    const selection=getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    status.textContent=t('Скопируйте выделенную сумму вручную.','Copy the selected checksum manually.')
   }
  }
  let check=0
  upload.onchange=async()=>{
   const file=upload.files[0]
   if(!file)return
   upload.value=''
   const serial=++check
   const mismatch=t('Файл отличается от выбранной версии. Проверьте номер версии или скачайте архив заново.','File mismatch. Check the release number or download the ZIP again.')
   if(file.size!==row.bytes){status.textContent=mismatch;return}
   status.textContent=t('Проверяем…','Checking…')
   try{
    const bytes=await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
    const hash=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
    if(check===serial)status.textContent=hash===row.sha256?t('SHA-256 совпадает. Это выбранный архив.','SHA-256 matches the selected release.'):mismatch
   }catch{
    if(check===serial)status.textContent=t('Проверка недоступна. Сравните сумму вручную.','Verification unavailable. Compare the checksum manually.')
   }
  }
 }
 function render(id,rows){
  const supply=id==='supply'
  body.replaceChildren()
  create(body,'p',supply?'Paper / Purpur 1.21.4 · Java 21':'Paper / Spigot 1.20.4 · Java 17+','rel-platform')
  const line=create(body,'div','','rel-row')
  const label=create(line,'label',t('Версия','Version'))
  const picker=create(label,'select')
  rows.forEach((row,i)=>picker.add(new Option(row.version+(i?'':t(' · текущая',' · latest')),i)))
  if(rows.length===1)picker.replaceWith(create(document.createDocumentFragment(),'b',rows[0].version))
  const download=create(line,'a','','rel-zip')
  download.download=''
  const notes=create(body,'div')
  if(supply){
   const track=create(body,'div','','rel-track')
   const caption=create(track,'label',t('Какая версия стоит у вас?','Which version are you running?'))
   const installed=create(caption,'select')
   installed.add(new Option(t('Не отслеживать','Do not track'),''))
   for(const row of rows)installed.add(new Option(row.version,row.version))
   const message=create(track,'output')
   const key='rm.supply.installed'
   function compare(){
    const current=installed.value
    const newer=current&&current!==rows[0].version
    message.textContent=!current?t('Выбор сохраняется только в этом браузере.','Stored only in this browser.'):newer?
     t('Доступно обновление до ','Update available to ')+rows[0].version+t('. Сохраните копию настроек перед заменой JAR.','. Back up your settings before replacing the JAR.'):
     t('У вас последняя версия Studio.','You have the latest Studio release.')
    document.querySelectorAll('[data-release=supply]').forEach(button=>{
     if(newer)button.dataset.update=t('Доступна ','Available ')+rows[0].version
     else delete button.dataset.update
    })
   }
   try{installed.value=localStorage.getItem(key)||''}catch{}
   compare()
   installed.onchange=()=>{
    compare()
    try{if(installed.value)localStorage.setItem(key,installed.value);else localStorage.removeItem(key)}
    catch{message.textContent+=t(' Браузер не сохранил выбор.',' Browser could not save your selection.')}
   }
  }
  function select(index){
   const row=rows[index]
   const early=row.version.startsWith('0.1.')
   const lite=/^0\.[1-4]\./.test(row.version)
   find('#rel-name').textContent=names[id]+(supply?(lite?' Lite':' Studio'):'')
   download.href='shop/'+encodeURIComponent(row.file)
   download.textContent=t('↓ Скачать ZIP','↓ Download ZIP')+' · '+Math.ceil(row.bytes/1024)+t(' КБ',' KB')
   notes.replaceChildren()
   if(supply&&row.version.startsWith('0.6.'))create(notes,'p',t('В 0.6 появились анимации меню. Можно сохранить config.yml от Studio 0.5.','Version 0.6 adds menu animations. Keep your existing Studio 0.5 config.yml.'))
   if(index)create(notes,'p',t('Архивная версия. Настройки новых сборок могут не подойти. Проверяйте на копии сервера.','Older build. Newer configuration files may not work. Test on a server copy.'),'rel-warning')
   if(supply)create(notes,'p',early?
    t('Старая экономика с изумрудами и кредитами. Vault не нужен.','Legacy emerald and credit economy. No Vault required.'):
    t('Для выплат нужны Vault и плагин экономики с поддержкой Vault.','Payouts require Vault and a Vault-compatible economy plugin.'))
   if(row.version.startsWith('0.2.'))create(notes,'p',t('В этой версии продажа проходит без подтверждения.','In this version, sales do not ask for confirmation.'))
   create(notes,'h3',t('Установка','Installation'))
   const list=create(notes,'ol')
   create(list,'li',t('Остановите сервер и сделайте резервную копию. Распакуйте ZIP.','Stop the server, back it up and extract the ZIP.'))
   create(list,'li',t('Поместите ','Place ')).append(create(document.createDocumentFragment(),'strong',row.jar),t(' в папку plugins. Уберите прежний JAR этого плагина.',' in plugins. Remove any older JAR of this plugin.'))
   create(list,'li',t('Запустите сервер. В игре проверьте команду /','Start the server. In game, test /')+id+'.')
   checksum(notes,row)
   create(notes,'small',row.license==='unspecified'?t('В архиве нет условий лицензии. Уточните права на распространение у студии.','The archive has no licence terms. Ask the studio before redistributing.'):row.license)
  }
  picker.onchange=()=>select(picker.selectedIndex)
  select(0)
 }
 window.rmReleases=async id=>{
  if(!Object.hasOwn(names,id))return
  const current=++generation
  find('#rel-name').textContent=names[id]
  body.textContent=t('Загрузка версий…','Loading releases…')
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  try{
   const response=await fetch('shop/releases.json',{signal:AbortSignal.timeout(10000)})
   if(!response.ok)throw Error()
   const rows=(await response.json())[id]
   if(current===generation&&dialog.open)render(id,rows)
  }catch{
   if(current!==generation)return
   body.textContent=t('Не удалось загрузить список версий.','Could not load releases.')
   create(body,'button',t('Повторить','Retry'),'rel-retry').onclick=()=>window.rmReleases(id)
  }
 }
})()
