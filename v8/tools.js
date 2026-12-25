/* Each tool has its own form, preview, export and local state. No network requests. */
(() => {
  'use strict'
  const app = document.querySelector('#tools-app')
  if (!app) return
  const lang = document.documentElement.lang === 'en' ? 'en' : 'ru'
  const t = (ru, en) => lang === 'ru' ? ru : en
  const $ = sel => app.querySelector(sel)
  const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const ids = [
    ['motd',t('Генератор MOTD','MOTD generator'),t('Две строки в списке серверов Java Edition. Добавьте цвет кодами & и скопируйте готовую строку в server.properties.','Format both lines of your Java Edition server listing with & codes. Copy the result into server.properties.')],
    ['minimessage',t('Редактор MiniMessage','MiniMessage editor'),t('Выделите фразу и примените стиль. Предпросмотр поддерживает имена цветов, HEX, градиент из двух HEX-цветов, жирный шрифт, курсив и подчёркивание.','Select text and apply a style. Preview supports named colors, HEX, two-color HEX gradients, bold, italics and underline.')],
    ['hosting',t('Подбор хостинга','Hosting estimate'),t('Оцените стартовый объём памяти для одного сервера Java Edition с заранее созданным миром.','Estimate starting memory for one Java Edition server with a pre-generated world.')],
    ['yaml',t('Проверка YAML','YAML checker'),t('Проверьте синтаксис и повторяющиеся ключи. Поля конкретных плагинов не проверяются. Не вставляйте пароли.','Check syntax and duplicate keys. Plugin-specific fields are outside this check. Remove passwords first.')],
    ['menu',t('Редактор меню','Inventory editor'),t('Выберите ячейку, предмет и подпись. Экспортируйте раскладку в YAML как спецификацию для разработчика.','Pick a slot, item and label. Export the layout as a YAML specification for your developer.')],
    ['gradient',t('Градиент текста','Text gradients'),t('Задайте два цвета. Получите строку MiniMessage, HEX-коды для чата или градиент CSS.','Pick two colors. Export a MiniMessage tag, chat HEX codes or a CSS gradient.')],
    ['palette',t('Палитра бренда','Brand palette'),t('Соберите пять оттенков из одного базового цвета и экспортируйте их в CSS.','Build a five-color scale from one base color and export it as CSS.')],
    ['contrast',t('Контраст текста','Contrast checker'),t('Проверьте читаемость по WCAG 2.2 для обычного и крупного текста на сплошном фоне.','Check WCAG 2.2 contrast for normal and large text on a solid background.')],
    ['qr',t('Генератор QR','QR generator'),t('Вставьте адрес страницы или обычный текст. Перед печатью проверьте код камерой телефона.','Enter a web address or text. Check the code with a phone camera before printing.')],
    ['cost',t('Стоимость сайта','Website estimate'),t('Выберите основу сайта и дополнения. Сумма рассчитана по стартовым ценам каталога RivetMint.','Choose a website and add-ons. Totals use starting prices from the RivetMint catalog.')],
    ['brief',t('Конструктор ТЗ','Brief builder'),t('Сформулируйте задачу для команды и сохраните документ. Ответы остаются на этой странице до её закрытия или обновления.','Describe the job for your team and save the document. Answers stay on this page until you close or reload it.')],
    ['checklist',t('Готовность к запуску','Launch checklist'),t('Отмечайте проверенные пункты. Если браузер разрешает локальное хранение, прогресс сохранится на этом устройстве.','Mark verified items. Progress stays on this device when browser storage is enabled.')]
  ]
  const sections = ['Minecraft',t('Бизнес','Business')]
  const opt = (v,name) => `<option value="${v}">${esc(name)}</option>`
  const groupLinks = i => ids.slice(i*6,i*6+6).map(([id,title],n)=>`<a href="#${id}" data-tool="${id}"><span>${String(i*6+n+1).padStart(2,'0')}</span>${title}</a>`).join('')
  app.innerHTML = `
    <div class="rt-heading"><h1>RivetMint <span>Tools</span></h1><p>${t('12 бесплатных инструментов','12 free tools')}<br>${t('Всё работает в браузере','Everything runs in your browser')}</p></div>
    <div class="rt-layout">
      <nav aria-label="${t('Инструменты','Tools')}">${sections.map((s,i)=>`<h3>${s}</h3>${groupLinks(i)}`).join('')}</nav>
      <label class="rt-compact">${t('Выбрать инструмент','Choose a tool')}<select id="rt-switch">${sections.map((s,i)=>`<optgroup label="${s}">${ids.slice(i*6,i*6+6).map(([k,v])=>opt(k,v)).join('')}</optgroup>`).join('')}</select></label>
      <section id="rt-editor" aria-labelledby="rt-heading-name"></section>
    </div>`
  const val = name => $('#rt-'+name).value
  const field = (name,label,value,props='') => `<label>${label}<input id="rt-${name}" value="${esc(value)}" ${props}></label>`
  const area = (name,label,value,rows=3,max=1500)=>`<label>${label}<textarea id="rt-${name}" rows="${rows}" maxlength="${max}" spellcheck="false">${esc(value)}</textarea></label>`
  const choices = (name,label,opts)=>`<label>${label}<select id="rt-${name}">${opts.map(([k,v])=>opt(k,v)).join('')}</select></label>`
  const color = (name,label,value)=>`<div class="rt-col"><label for="rt-${name}">${label}</label><span class="rt-picker"><input id="rt-${name}" type="color" value="${value}"><input type="text" aria-label="HEX · ${label}" maxlength="7" spellcheck="false" data-hex="${name}" value="${value.toUpperCase()}"></span></div>`
  const check = (key,n,checked=false)=>`<label class="rt-check"><input type="checkbox" value="${key}" ${checked?'checked':''}>${esc(n)}</label>`
  const btn = (key,label) => `<button type="button" class="rt-ghost" data-act="${key}">${label}</button>`
  const action = key => $('[data-act="'+key+'"]')
  const space = (left,right) => `<div class="rt-split"><div class="rt-fields">${left}</div><div class="rt-preview">${right}</div></div>`
  const box = '<div id="rt-render"></div>'
  const output = (v,filename='RivetMint.txt') => {
    $('#rt-result').value = v
    $('#rt-save').download=filename
    $('#rt-save').hidden=!v
    $('#rt-copy').disabled=!v
    $('#rt-note').textContent=''
  }
  const parseColor = c => [1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
  const blend = (from,to,f) => {
    const b=parseColor(to)
    return '#'+parseColor(from).map((a,i)=>Math.round(a+(b[i]-a)*f).toString(16).padStart(2,'0')).join('')
  }
  const rgbText = (a,b,txt)=>[...txt].map((c,i,letters)=>[blend(a,b,i/Math.max(1,letters.length-1)),c])
  const miniEscape = s => s.replace(/[\\<]/g,'\\$&')
  const mcColors = ['000000','0000aa','00aa00','00aaaa','aa0000','aa00aa','ffaa00','aaaaaa','555555','5555ff','55ff55','55ffff','ff5555','ff55ff','ffff55','ffffff']
  const names = 'black dark_blue dark_green dark_aqua dark_red dark_purple gold gray dark_gray blue green aqua red light_purple yellow white'.split(' ')
  const templates = {}
  let update = ()=>{}, click = ()=>{}
  function add(id, html, render, interact=()=>{}){templates[id]={html,render,interact}}
  const preview = html=>$('#rt-render').innerHTML=html
  const flag = msg=>$('#rt-msg').textContent=msg
  const mono = html=>`<div class="rt-game">${html}</div>`
  // Only parse recognized codes. Untrusted text is escaped at every preview boundary.
  const legacy = s => {
    let css=''
    return s.split(/([&§][0-9a-flmnor])/ig).map(token=>{
      if(!/^[&§][0-9a-flmnor]$/i.test(token))return `<span style="${css}">${esc(token)}</span>`
      const k=token[1].toLowerCase()
      if(k==='r')css=''
      else if(/[0-9a-f]/.test(k))css='color:#'+mcColors[parseInt(k,16)]+';'
      else css+={l:'font-weight:900;',o:'font-style:italic;',n:'text-decoration:underline;',m:'text-decoration:line-through;'}[k]
      return ''
    }).join('')
  }
  add('motd',()=>space(
    field('one',t('Верхняя строка','Top line'),'&b&lRivetMint &f· Survival','maxlength="100"')+
    field('two',t('Нижняя строка','Bottom line'),t('&aНовый сезон &7/ &eЗаходите!','&aNew season &7/ &eJoin now!'),'maxlength="100"')+
    `<div class="rt-swatches">${mcColors.map((c,i)=>`<button type="button" data-code="${i.toString(16)}" style="--mc:#${c}" aria-label="&amp;${i.toString(16)}"></button>`).join('')}</div>
    <div class="rt-flex">${btn('l',t('Жирный','Bold'))}${btn('o',t('Курсив','Italic'))}${btn('r',t('Сброс стиля','Reset style'))}</div>`,box),()=>{
    const lines=[val('one'),val('two')]
    preview(mono(`<div class="rt-state"><img alt="" src="assets/icon.svg" width="50" height="50"><b>Java Edition</b><span>◆ ◆ ◆</span></div>`+lines.map(v=>`<div>${legacy(v)||'&nbsp;'}</div>`).join('')))
    const text=lines.map(s=>s.replaceAll('\\','\\\\').replace(/[&§]([a-flmnor0-9])/gi,'\\u00A7$1').replace(/^ +/,m=>'\\ '.repeat(m.length))).join('\\n')
    output(lines.some(Boolean)?'motd='+text:'','motd.txt')
    flag(t('Строки могут переноситься при другом масштабе интерфейса.','Line wrapping depends on the client UI scale.'))
  },b=>{
    const input=$('#rt-'+lastLine)
    if(input.value.length<=98)input.setRangeText('&'+(b.dataset.code||b.dataset.act),input.selectionStart,input.selectionStart,'end')
    input.focus()
  })
  let lastLine='one'
  app.addEventListener('focusin',e=>{if(['rt-one','rt-two'].includes(e.target.id))lastLine=e.target.id.slice(3)})
  const tagStyles={bold:'font-weight:900',italic:'font-style:italic',underlined:'text-decoration:underline'}
  function miniPreview(s){
    const stack=[]
    let unsupported=false
    const gradient = /<gradient:(#[\da-f]{6}):(#[\da-f]{6})>((?:\\[<\\]|[^<\\])*)<\/gradient>/i
    const tokens=s.split(/(\\[<\\]|<gradient:#[\da-f]{6}:#[\da-f]{6}>(?:\\[<\\]|[^<\\])*<\/gradient>|<[^<>\n]*>)/i)
    const result=tokens.map(part=>{
      const match=part.match(gradient)
      if(match){
        const letters=rgbText(match[1],match[2],match[3].replace(/\\([<\\])/g,'$1'))
        return `<span style="${stack.map(f=>f.style).join(';')}">${letters.map(([c,l])=>`<span style="color:${c}">${esc(l)}</span>`).join('')}</span>`
      }
      if(/^<.*>$/.test(part)){
        const key=part.slice(1,-1).toLowerCase()
        if(key==='reset'){stack.length=0;return ''}
        if(key==='newline')return '<br>'
        if(key.startsWith('/')&&stack.at(-1)?.key===key.slice(1)){stack.pop();return ''}
        const index=names.indexOf(key)
        const style=/^#[\da-f]{6}$/.test(key)?'color:'+key:index>=0?'color:#'+mcColors[index]:Object.hasOwn(tagStyles,key)?tagStyles[key]:null
        if(style){if(stack.length<48)stack.push({key,style});else unsupported=true;return ''}
        unsupported=true
      }
      return part?`<span style="${stack.map(f=>f.style).join(';')}">${esc(part.replace(/^\\([<\\])$/,'$1'))}</span>`:''
    }).join('')
    flag(unsupported?t('Некоторые теги не распознаны. Проверьте результат в игре.','Some tags are not supported here. Verify in game.'):'')
    return result
  }
  add('minimessage',()=>space(area('mini','MiniMessage',t('<aqua>Добро пожаловать</aqua> на <bold>RivetMint!</bold>','<aqua>Welcome</aqua> to <bold>RivetMint!</bold>'),5)+color('tag',t('Цвет выделения','Highlight color'),'#50ccec')+
    `<div class="rt-flex">${btn('color',t('Применить','Apply'))}${btn('bold','<b>B</b>')}${btn('italic','<i>I</i>')}${btn('underlined','<u>U</u>')}</div>`,box),
    ()=>{preview(mono(miniPreview(val('mini'))));output(val('mini'),'MiniMessage.txt')},
    b=>{
      const tag=b.dataset.act==='color'?val('tag'):b.dataset.act
      const input=$('#rt-mini')
      const a=input.selectionStart,z=input.selectionEnd
      const word=input.value.slice(a,z)||t('текст','text')
      input.setRangeText('<'+tag+'>'+word+'</'+tag+'>',a,z)
      input.focus();input.setSelectionRange(a+tag.length+2,a+tag.length+word.length+2)
    })
  const players=t('Одновременные игроки','Concurrent players'),view=t('Дистанция обзора, чанки','View distance in chunks')
  add('hosting',()=>space(choices('core',t('Сборка','Server'),[['paper','Paper / Purpur'],['vanilla','Vanilla'],['mod','Fabric / NeoForge']])+
    field('online',players,30,'type="number" min="1" max="500" step="1"')+field('view',view,8,'type="number" min="3" max="24" step="1"')+
    choices('load',t('Нагрузка','Workload'),[['1',t('Обычное выживание','Standard survival')],['1.5',t('Фермы или сложные механики','Large farms or custom mechanics')]]),box),
    ()=>{
      if(!['online','view'].every(n=>val(n)&&$('#rt-'+n).validity.valid)){
        preview('');flag(t('Укажите 1–500 игроков и 3–24 чанка целыми числами.','Enter whole numbers for 1–500 players and 3–24 chunks.'));output('');return
      }
      const core=val('core'),base={paper:3,vanilla:2,mod:6}[core],viewN=+val('view'),n=+val('online')
      const load=+val('load')
      const floor=Math.ceil(base+n*0.06*(viewN/8)**2*load)
      const ram=floor+'–'+Math.ceil(floor*1.35)+' GiB'
      const note=t('Ориентир для Java без ОС. Оставьте ещё 2 GiB системе. Важна скорость одного ядра. Перед запуском замерьте MSPT на своей сборке.','Java estimate excluding the OS. Reserve another 2 GiB for the system. Prioritize single-core speed and test MSPT with your own setup.')
      const formula=`${base} + ${n} × 0.06 × (${viewN}/8)² × ${load}`
      const warn=n>100?t('При таком онлайне сначала протестируйте разделение нагрузки между серверами.','Test splitting players across servers at this scale. '):''
      preview(`<b class="rt-big">${ram}</b><p>${note}</p><small>${formula} · ${t('оценка с запасом до 35%','rule of thumb with up to 35% headroom')}</small>`)
      flag(warn);output([$('#rt-core').selectedOptions[0].text,players+' · '+n,view+' · '+viewN,ram,formula,note,warn].filter(Boolean).join('\n'),'hosting.txt')
    })
  add('yaml',()=>space(area('yaml','YAML','server:\n  name: RivetMint\n  worlds:\n    - lobby\n    - survival',10,64000)+
    btn('spaces',t('Заменить табуляцию в отступах','Convert tab indents')),box),
    ()=>{
      const src=val('yaml')
      if(!src.trim()){preview(t('Вставьте YAML в редактор.','Paste YAML into the editor.'));output('');return}
      try{
        const docs=jsyaml.loadAll(src,null,{schema:jsyaml.CORE_SCHEMA})
        preview(`<b class="rt-big">✓ YAML</b><p>${t('Синтаксис корректен. Документов','Valid syntax. Documents')} · ${docs.length}</p>`)
        output(src,'config.yml')
      }catch(e){
        const position=e.mark?[t('Строка','Line')+' '+(e.mark.line+1),t('столбец','column')+' '+(e.mark.column+1)].join(', '):'YAML'
        preview(`<b>${position}</b><p>${esc(e.reason||e.message)}</p>`);output('')
      }
    },()=>{$('#rt-yaml').value=val('yaml').replace(/^[\t ]+/gm,m=>m.replaceAll('\t','  '))})
  // Inventory slots are numbered from zero in Java. Hidden rows stay in memory while editing.
  const materials=[['AIR',t('Пусто','Empty'),''],['COMPASS',t('Компас','Compass'),'◈'],['BOOK',t('Книга','Book'),'▤'],['EMERALD',t('Изумруд','Emerald'),'◆'],['DIAMOND',t('Алмаз','Diamond'),'♦'],['CHEST',t('Сундук','Chest'),'▣'],['ARROW',t('Стрела','Arrow'),'➜'],['BARRIER',t('Барьер','Barrier'),'⊘']]
  const slots={11:[1,t('Миры','Worlds')],13:[2,t('Правила','Rules')],15:[3,t('Магазин','Shop')]}
  let slot=11
  function selectSlot(n){
    slot=n
    const [material,label]=slots[n]||[0,'']
    $('#rt-material').value=material
    $('#rt-label').value=label
  }
  add('menu',()=>space(
    field('title',t('Заголовок','Title'),t('Главное меню','Main menu'),'maxlength="40"')+
    choices('rows',t('Ряды','Rows'),[3,1,2,4,5,6].map(k=>[k,k+' × 9']))+
    '<strong id="rt-slot"></strong>'+choices('material',t('Предмет','Item'),materials.map((m,i)=>[i,m[1]]))+
    field('label',t('Подпись','Label'),'','maxlength="60"')+btn('clear',t('Очистить ячейку','Clear slot')),box),()=>{
      const count=9*Number(val('rows'))
      if(slot>=count)selectSlot(count-1)
      const idx=+val('material')
      slots[slot]=[idx,val('label')]
      $('#rt-slot').textContent=t('Ячейка','Slot')+' '+slot
      $('#rt-label').disabled=!idx
      const items=[]
      const html=Array.from({length:count},(_,n)=>{
        const [i,label]=slots[n]||[0,'']
        if(i)items.push({slot:n,material:materials[i][0],name:label||materials[i][1]})
        const title=esc(n+' · '+materials[i][1]+(i&&label?' · '+label:''))
        return `<button data-slot="${n}" aria-pressed="${n===slot}" title="${title}" aria-label="${title}" data-index="${i}">${materials[i][2]}</button>`
      }).join('')
      preview(`<b>${esc(val('title'))}</b><div class="rt-grid">${html}</div><small>${t('Нумерация с нуля. В экспорт попадут только видимые предметы.','Zero-based slots. Only items in visible rows are exported.')}</small>`)
      output(jsyaml.dump({title:val('title'),rows:count/9,items}),'inventory.yml')
    },b=>{if('slot' in b.dataset)selectSlot(+b.dataset.slot);else{slots[slot]=[0,''];selectSlot(slot)}})
  add('gradient',()=>space(field('text',t('Текст','Text'),'RivetMint','maxlength="120"')+
    color('from',t('Начало','From'),'#62d9ff')+color('to',t('Конец','To'),'#b5a2ff')+
    choices('format',t('Формат','Format'),[['mini','MiniMessage'],['hex','&#RRGGBB'],['css','CSS']]),box),
    ()=>{
      const a=val('from'),b=val('to'),text=val('text')
      const letters=rgbText(a,b,text)
      preview(mono('<b class="rt-big">'+letters.map(([c,l])=>`<span style="color:${c}">${esc(l)}</span>`).join('')+'</b>'))
      const formats={css:`background: linear-gradient(90deg, ${a}, ${b});\nbackground-clip: text;\ncolor: transparent;`,hex:letters.map(([c,l])=>'&'+c+l).join(''),mini:text?`<gradient:${a}:${b}>${miniEscape(text)}</gradient>`:''}
      output(formats[val('format')],val('format')==='css'?'gradient.css':'gradient.txt')
    })
  const luma = c=>parseColor(c).map(n=>n/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0)
  add('palette',()=>space(color('brand',t('Базовый цвет','Base color'),'#1168eb')+
    field('blend',t('Разброс оттенков','Shade spread'),88,'type="range" min="25" max="96"')+btn('random',t('Случайный цвет','Random color')),box),()=>{
      const base=val('brand')
      const palette=[1,.5,0,-.4,-.78].map(f=>blend(base,f>0?'#ffffff':'#000000',Math.abs(f)*val('blend')/100))
      preview('<div class="rt-scale">'+palette.map(c=>`<div style="background:${c};color:${luma(c)>.179?'black':'white'}">${c.toUpperCase()}</div>`).join('')+'</div>')
      output(':root {\n'+palette.map((c,i)=>'  --brand-'+(100+i*200)+': '+c+';').join('\n')+'\n}','palette.css')
    },()=>{$('#rt-brand').value='#'+Math.floor(Math.random()*16777216).toString(16).padStart(6,'0')})
  add('contrast',()=>space(
    color('ink',t('Текст','Text'),'#15375a')+color('paper',t('Фон','Background'),'#d3ecff')+
    btn('swap',t('Поменять местами','Swap colors')),box),
    ()=>{
      const fg=val('ink'),bg=val('paper'),a=luma(fg),b=luma(bg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05)
      const grade=(a,b)=>ratio>=b?'AAA':ratio>=a?'AA':t('Не проходит','Fails')
      const text=[t('Обычный текст','Normal text')+' · '+grade(4.5,7),t('Крупный текст','Large text')+' · '+grade(3,4.5)]
      const score=(Math.floor(ratio*100)/100).toFixed(2)+' : 1'
      preview(`<div class="rt-aa" style="color:${fg};background:${bg}"><b class="rt-big">RivetMint</b> ${t('Текст для проверки','Sample text')}</div><b class="rt-big">${score}</b>${text.join('<br>')}`)
      flag(t('Крупный текст — от 24 px или около 19 px для жирного начертания.','Large text starts at 24 px or about 19 px for bold text.'))
      output(['WCAG 2.2',fg+' / '+bg,score,...text].join('\n'),'contrast.txt')
    },()=>{const a=val('ink');$('#rt-ink').value=val('paper');$('#rt-paper').value=a})
  add('qr',()=>space(area('data',t('Ссылка или текст','URL or text'),'https://wwfot.github.io/rivetmint-studio/',4,512)+
    choices('level',t('Коррекция ошибок','Error correction'),[['M','M · 15%'],['L','L · 7%'],['Q','Q · 25%'],['H','H · 30%']])+
    btn('png',t('Скачать PNG','Save PNG')),box),()=>{
      const data=val('data')
      const bytes=new TextEncoder().encode(data).length
      action('png').disabled=true
      if(!data.trim()||bytes>512){preview('');output('');flag(t('Введите от 1 до 512 байт текста.','Enter 1 to 512 bytes of text.'));return}
      qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8']
      const qr=qrcode(0,val('level'))
      qr.addData(data,'Byte');qr.make()
      const size=qr.getModuleCount()
      const scale=Math.ceil(760/(size+8))
      preview(`<canvas width="${(size+8)*scale}" height="${(size+8)*scale}" aria-label="QR"></canvas>`)
      const canvas=$('canvas'),ctx=canvas.getContext('2d')
      ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
      ctx.fillStyle='black'
      for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(qr.isDark(y,x))ctx.fillRect((x+4)*scale,(y+4)*scale,scale,scale)
      action('png').disabled=false
      output(data,'qr-content.txt')
      flag(bytes+' / 512 '+t('байт','bytes'))
    },()=>{const a=document.createElement('a');a.href=$('canvas').toDataURL();a.download='RivetMint-QR.png';a.click()})
  const service = id=>window.businessServices.find(item=>item.id===id)
  const price = item=>t('от '+item.rub.toLocaleString('ru')+' ₽ / от '+item.eur+' €','from €'+item.eur+' / from '+item.rub.toLocaleString('en')+' RUB')
  const website = ['landing','web','shop','apps']
  const addOns=['brand','booking','crm','integrations','seo']
  const selectedServices=()=>[val('website'),...Array.from(app.querySelectorAll('.rt-check input:checked'),i=>i.value)].map(service)
  add('cost',()=>space(choices('website',t('Тип сайта','Website type'),website.map(id=>[id,service(id)[lang].name]))+
    addOns.map(id=>check(id,service(id)[lang].name)).join(''),box+
    btn('project',t('Добавить в проект','Add to project'))+`<a href="config${t('','-en')}.html?area=biz">${t('Детальный расчёт','Detailed estimate')} ↗</a>`),()=>{
      const list=selectedServices(),sum=k=>list.reduce((v,s)=>v+s[k],0)
      const amount=price({rub:sum('rub'),eur:sum('eur')})
      preview(`<b class="rt-amount">${amount}</b><p>${esc(list[0][lang].base)}</p>`)
      output([amount,...list.map(s=>s[lang].name+' · '+price(s)+'\n'+s[lang].base)].join('\n\n'),'website.txt')
    },()=>{
      rmStore.save([...rmStore.all(),...selectedServices().map(s=>'biz:'+s.id)])
      document.querySelector('.rm-bar [data-panel=project]').click()
    })
  const questions=[
    t('Компания или проект','Company or project'),
    t('Кто будет пользоваться сайтом?','Who will use the website?'),
    t('Какую задачу должен решить сайт?','What is the website for?'),
    t('Какие страницы и функции нужны?','Which pages and features do you need?'),
    t('Какие материалы уже есть?','Which assets do you already have?'),
    t('Бюджет и срок запуска','Budget and launch date')]
  add('brief',()=>`<div class="rt-questions">${questions.map((q,i)=>[0,5].includes(i)?field('q'+i,q,'','maxlength="160"'):area('q'+i,q,'',3)).join('')}</div>`,()=>{
    const values=questions.map((q,i)=>val('q'+i).trim())
    const count=values.filter(Boolean).length
    flag(count+' / '+questions.length+' · '+t('Неизвестные детали уточним при обсуждении.','We can discuss any missing details later.'))
    output(count?[t('Техническое задание','Project brief'),...questions.map((q,i)=>q+'\n'+(values[i]||t('Уточнить','To discuss')))].join('\n\n'):'','brief.txt')
  })
  const tests=[
    t('Проверить домен, HTTPS и переадресации','Verify domain, HTTPS and redirects'),
    t('Открыть каждую ссылку в меню и подвале','Open every header and footer link'),
    t('Проверить цены, контакты и юридические данные','Review prices, contact details and legal information'),
    t('Проверить страницу на телефоне и компьютере','Test mobile and desktop layouts'),
    t('Пройти заказ с клавиатуры и проверить фокус','Test the order flow and focus with a keyboard'),
    t('Отправить тестовую заявку и проверить доставку','Submit a test request and verify delivery'),
    t('Проверить ошибки формы и повторную попытку','Check form validation and retry behavior'),
    t('Проверить контраст и описания изображений','Check contrast and image descriptions'),
    t('Сжать изображения и замерить скорость загрузки','Compress images and measure load speed'),
    t('Проверить заголовки, индексацию и карту сайта','Review titles, indexing and sitemap'),
    t('Проверить согласия на обработку данных','Verify data processing consents'),
    t('Проверить резервное копирование и восстановление','Test backup and restore')]
  const checkKey='rivetmint.launch.checks.1'
  add('checklist',()=>{
    let saved=[]
    try{const data=JSON.parse(localStorage.getItem(checkKey));if(Array.isArray(data))saved=data}catch{}
    return space(tests.map((label,i)=>check(i,label,saved.includes(i))).join(''),box+btn('reset',t('Снять отметки','Clear checks')))
  },()=>{
    const marked=Array.from(app.querySelectorAll('.rt-check input:checked'),k=>Number(k.value))
    try{localStorage.setItem(checkKey,JSON.stringify(marked))}catch{flag(t('Сохранение на устройстве недоступно.','Storage is unavailable on this device.'))}
    const title=marked.length+' / '+tests.length
    preview(`<b class="rt-big">${title}</b><progress aria-label="${t('Прогресс','Progress')}" value="${marked.length}" max="${tests.length}"></progress><p>${esc(tests.find((v,i)=>!marked.includes(i))||t('Все пункты отмечены.','Every item is checked.'))}</p>`)
    output([title,...tests.map((v,i)=>(marked.includes(i)?'[x] ':'[ ] ')+v)].join('\n'),'launch.txt')
  },()=>{if(confirm(t('Снять все отметки?','Clear all checks?')))app.querySelectorAll('input:checked').forEach(k=>k.checked=false)})
  // Preserve editor values (including incomplete work) while moving between tool hashes.
  const cache = new Map()
  const editor = $('#rt-editor')
  let active=''
  async function copyResult(){
    const area=$('#rt-result'),status=$('#rt-note')
    try{
      await navigator.clipboard.writeText(area.value)
      status.textContent=t('Скопировано','Copied')
    }catch{
      area.focus();area.select()
      status.textContent=t('Выделили результат. Скопируйте его вручную.','Result selected. Copy it manually.')
    }
  }
  function display(){
    const [id,title,help]=ids.find(row=>row[0]===location.hash.slice(1))||ids[0]
    if(active===id)return
    if(active)cache.set(active,[...editor.childNodes])
    active=id
    document.title=title+' — RivetMint Tools'
    $('#rt-switch').value=id
    app.querySelectorAll('[data-tool]').forEach(a=>a.dataset.tool===id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
    const tool=templates[id]
    click=tool.interact
    editor.dataset.active=id
    if(cache.has(id))editor.replaceChildren(...cache.get(id))
    else{
      editor.innerHTML=`<h2 id="rt-heading-name">${title}</h2><p>${help}</p>
        ${tool.html()}
        <p id="rt-msg" role="status"></p>
        <div class="rt-out"><label>${t('Результат','Output')}<textarea id="rt-result" readonly rows="${id==='brief'||id==='menu'?7:3}" spellcheck="false"></textarea></label>
          <div class="rt-flex">
            <button type="button" class="rt-primary" id="rt-copy">${t('Скопировать','Copy')}</button>
            <a class="rt-ghost" href="#" id="rt-save" download>${t('Скачать','Download')} ↓</a>
            <span id="rt-note" role="status"></span>
          </div>
        </div>`
      if(id==='menu')selectSlot(slot)
      $('#rt-copy').onclick=copyResult
      $('#rt-save').onclick=e=>{
        const url=URL.createObjectURL(new Blob([val('result')],{type:'text/plain;charset=utf-8'}))
        e.currentTarget.href=url
        setTimeout(()=>URL.revokeObjectURL(url),12000)
      }
    }
    update=()=>{
      flag('')
      for(const field of editor.querySelectorAll('[data-hex]')){
        if(document.activeElement!==field)field.value=val(field.dataset.hex).toUpperCase()
      }
      tool.render()
    }
    update()
  }
  $('#rt-switch').onchange=e=>{location.hash=e.target.value}
  editor.addEventListener('input',e=>{
    const hex=e.target.dataset.hex
    if(hex){
      if(!/^#?[\da-f]{6}$/i.test(e.target.value)){
        e.target.setAttribute('aria-invalid','true')
        flag(t('Введите 6 знаков HEX, например #00AACC.','Enter 6 HEX digits, such as #00AACC.'))
        output('')
        return
      }
      e.target.removeAttribute('aria-invalid')
      $('#rt-'+hex).value='#'+e.target.value.replace('#','')
    }
    update()
  })
  editor.addEventListener('focusout',e=>{
    if(!e.target.dataset.hex)return
    e.target.value=val(e.target.dataset.hex).toUpperCase()
    e.target.removeAttribute('aria-invalid')
    update()
  })
  editor.addEventListener('keydown',e=>{
    if(!('slot' in e.target.dataset))return
    const diff={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.key]
    if(!diff)return
    e.preventDefault()
    const n=Number(e.target.dataset.slot)+diff
    $('[data-slot="'+n+'"]')?.click()
  })
  editor.addEventListener('click',e=>{
    const b=e.target.closest('button:not(#rt-copy)')
    if(!b)return
    click(b)
    update()
    if(b.dataset.slot)$('[data-slot="'+slot+'"]').focus({preventScroll:true})
  })
  window.addEventListener('hashchange',display)
  display()
})()
