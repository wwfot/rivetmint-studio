// Local, deterministic RU/EN intent parser. Output uses the MintSupply 0.4 layout alphabet.
window.mintDesign = function mintDesign(text, current, t) {
 const title=text.match(/[«“"]([^»”"]+)[»”"]/u)?.[1]?.trim()
 const s=text.toLowerCase().replace(/ё/g,'е').replace(/[«“"][^»”"]+[»”"]/gu,' ')
  .replace(/(^|[^а-яa-z])(один|одна|one|два|две|two|три|three|четыре|four|пять|five|шесть|six|семь|seven|восемь|eight|девять|nine)(?=\s+(?:ряд|строк|товар|предмет|ресурс|позици|row|item|offer|product|слот|slot))/gu,
   (_,prefix,n)=>prefix+[null,/один|одна|one/,/два|две|two/,/три|three/,/четыре|four/,/пять|five/,/шесть|six/,/семь|seven/,/восемь|eight/,/девять|nine/].findIndex(x=>x?.test(n)))
 const error=(ru,en)=>{throw new Error(t(ru,en))}
 if(title?.length>28)error('Название меню должно быть до 28 символов.','Keep the title within 28 characters.')
 const slots=s.match(/(\d+)\s*(?:слот|яче|мест|slot|cell)/)?.[1]??s.match(/^\s*(9|18|27|36|45|54)\s*$/)?.[1]
 const height=s.match(/(\d+)\s*(?:ряд|строк|row)/)?.[1]??s.match(/9\s*[xх×*]\s*(\d+)/)?.[1]??s.match(/(\d+)\s*[xх×*]\s*9\b/)?.[1]
 const big=/(?<!не)больш|двойн|double|large|big/.test(s)
 const small=/небольш|маленьк|малый|малое|мелк|компакт|обычный сундук|small|single chest/.test(s)
 const medium=/средн|medium/.test(s)
 const h=Number(height??(slots!=null?+slots/9:big?6:small?3:medium?4:current.height))
 if(!Number.isInteger(h)||h<1||h>6||(slots!=null&&h*9!==Number(slots)))
  error('Выберите от 1 до 6 рядов или 9, 18, 27, 36, 45, 54 слота.','Choose 1–6 rows or 9, 18, 27, 36, 45, 54 slots.')
 const items=s.match(/(\d+)\s*(?:товар|предмет|ресурс|позици|лотов|item|offer|product|good)/)?.[1]??s.match(/(?:товар\w*|товаров|items?|offers?)\s*[:=]\s*(\d+)/)?.[1]
 const colors=[
  ['B',/голуб|ледян|зимн|небесн|light blue|sky blue|ice|frost/],
  ['D',/син(?:ий|яя|ее|ие|юю|им|их|ей|его|ем|ю|ева)|морск|океан|(?<!light )(?<!sky )\bblue|navy|ocean/],
  ['C',/бирюз|циан|cyan|turquoise/],['G',/лайм|салатов|мятн|lime|mint/],
  ['N',/зелен|лесн|\bforest|(?:^|\s)лес(?:[,.\s]|$)|изумруд|природ|green|jungle/],
  ['A',/оранж|янтар|лав[аы]|огнен|закат|огонь|orange|amber|sunset|fire|lava/],
  ['K',/темн|черн|ночь|ночн|обсидиан|угольн|dark|black|night|obsidian/],
  ['R',/красн|бордов|рубинов|багров|алый|алая|алыми|алого|кровав|\bred\b|ruby|crimson|scarlet|burgundy/],
  ['W',/бел[а-я]|снеж|white|snow/],['Y',/желт|золот|gold|yellow/],
  ['P',/фиолет|сирен|лаванд|purple|violet|lavender/],['M',/пурпур|малинов|magenta/],
  ['H',/розов|pink/],['F',/коричнев|шоколад|brown|chocolate/],
  ['L',/светло[ -]?сер|light gr[ae]y/],['S',/(?<!светло-)(?<!светло )сер(?:ый|ая|ого|ым|ое|ые)|(?<!light )gr[ae]y/]]
 const palette=colors.map(([id,re])=>{
  const index=s.search(re)
  const before=s.slice(0,index).split(/[,.;]/).pop()
  const after=s.slice(index).split(/[,.;]/)[0]
  const accent=/^[^\s]+\s+(?:цвет\S*\s+)?(?:акцент|вставк|угл|accent|corner|trim)/.test(after)||/(?:акцент[а-я]*|accents?)\s*(?:[:—-]|в|in)?\s*$/.test(before)
  return {id,index,accent}
 }).filter(c=>c.index>=0).sort((a,b)=>a.accent-b.accent||a.index-b.index).map(c=>c.id)
 // Mood words supply missing colours. Explicit colour choices always win.
 const mood=[
  [/неон|кибер|cyber|neon/,'MC'],[/незер|адск|стиле ада|nether|inferno/,'RK'],
  [/эндер|край|космо|галакт|ночн.*неб|ender|galaxy|space/,'PK'],
  [/япон|сакур|japan|sakura/,'HW'],[/пират|pirate/,'FY'],
  [/королев|премиум|роскош|royal|premium|luxury/,'KY'],
  [/ведьм|магич|волшеб|magic|wizard/,'PM'],[/пастель|pastel/,'HB'],
  [/пустын|desert/,'YA'],[/хэллоу|тыкв|halloween/,'AK'],[/лес|forest/,'NF'],
  [/море|морск|океан|ocean|marine/,'DB'],[/зимн|лед|снег|snow|winter|frost/,'BW'],
  [/радуж|ярк|bright|vivid/,'AY']
 ].find(([re])=>re.test(s))
 if(mood)for(const id of mood[1])if(!palette.includes(id)&&palette.length<2)palette.push(id)
 const noGlass=/без (?:рам|стек|декор|панел)|чист(?:ый|ое)|no (?:border|glass|frame|decor)|plain|без оформления/.test(s)
 const styles=[['checks',/шахмат|клеточ|checker/],['corners',/по углам|уголк|в углах|corner/],
  ['stripes',/полос|stripe/],['sides',/по бокам|боков|sides/],['frame',/рамк|обод|периметр|контур|краям|border|frame|outline/],
  ['minimal',/минимал|лаконич|minimal|simple/],['solid',/залив|сплош|заполн|solid|fill/]]
 const style=/рамк|периметр|border|frame/.test(s)?'frame':styles.find(([,re])=>re.test(s))?.[0]
 const shapes=[['cross',/крест|плюс|cross/],['diamond',/ромб|diamond/],['diagonal',/диагон|diagonal/],
  ['columns',/колон|столб|вертикал|column|vertical/],['line',/горизонт|линию|одну строку|horizontal|in a line/],['middle',/центр|середин|cent[er]|middle/]]
 const shape=shapes.find(([,re])=>re.test(s))?.[0]
 const roles=[['I',/баланс[а-я]*|час(?:ы|ов|ики)|инфо|balance|clock|info/g],['X',/выход[а-я]*|закры[а-я]*|крестик|close|exit/g]]
 const prefs={}
 for(const [role,re] of roles){
  const found=re.exec(s)
  if(!found)continue
  const prefix=s.slice(0,found.index).split(/[,.;\n]/).pop()
  let tail=s.slice(re.lastIndex).split(/[,.;\n]|\s+(?:и|and)\s+(?=баланс|выход|закры|час|clock|close|exit|balance)/)[0]
  if(/(?:без|убери|убрать|скрой|скрыть|no|hide|remove|without)\s*$/.test(prefix)||/^\s*(?:убрать|скрыть|off)/.test(tail)){
   prefs[role]=null;continue
  }
  if(!/лев|прав|низ|верх|центр|сверху|снизу|left|right|top|bottom|middle|cent/.test(tail)&&!/[а-яa-z]+\s+(?:и|and)\s*$/.test(prefix))tail=prefix
  const col=/лев|left/.test(tail)?0:/прав|right/.test(tail)?8:4
  const row=/низ|снизу|нижн|bottom/.test(tail)?h-1:/верх|сверху|top/.test(tail)?0:role==='X'?h-1:0
  prefs[role]=row*9+col
 }
 if(/без кнопок|no buttons/.test(s))prefs.I=prefs.X=null
 if(!(title||slots||height||items||big||small||medium||palette.length||noGlass||style||shape||Object.keys(prefs).length))
  error('Уточните описание. Например, «27 слотов, синяя рамка, 5 товаров».','Try a size, colour or layout, e.g. “27 slots, blue border, 5 items”.')
 if(prefs.I!=null&&prefs.I===prefs.X)error('Баланс и выход попали в одну ячейку. Укажите разные места.','Choose different positions for balance and exit.')
 const length=h*9,capacity=Math.min(current.available,length-Number(prefs.I!==null)-Number(prefs.X!==null))
 const n=items==null?Math.min(current.count||5,capacity):Number(items)
 if(n<1||n>capacity)error('В эту раскладку можно поставить от 1 до '+capacity+' товаров. Проверьте размер и список ресурсов.','This layout supports 1–'+capacity+' offers. Check size and catalogue.')
 const a=palette[0]||'B',b=palette[1]||a
 const labels={
  frame:t('Рамка','Frame'),checks:t('Шахматка','Checkers'),corners:t('Уголки','Corners'),
  stripes:t('Полосы','Stripes'),sides:t('Колонны','Columns'),minimal:t('Минимализм','Minimal'),
  solid:t('Заливка','Solid'),empty:t('Без стекла','Plain'),wings:t('Крылья','Wings'),
  steps:t('Ступени','Steps'),bars:t('Полюса','Poles'),gates:t('Портал','Portal')
 }
 const motifs=noGlass?['empty']:style?[style]:['frame','wings','steps','bars','gates','sides']
 const candidates=[]
 const ratio=palette.length>1?.25:0
 for(const pattern of motifs)for(let variant=0;variant<12;variant++){
  const grid=Array.from({length},(_,i)=>{
   const x=i%9,y=Math.floor(i/9),dx=Math.min(x,8-x),dy=Math.min(y,h-1-y)
   const edge=dx===0||dy===0,corner=dx===0&&dy===0
   let on,accent
   switch(pattern){
    case 'empty':return '.'
    case 'checks':return (x+y+variant)%2?a:palette[1]||'.'
    case 'corners': case 'minimal':on=dx+dy<=(pattern==='corners'?1:0);accent=corner;break
    case 'sides':on=dx===0;accent=corner;break
    case 'stripes':on=(variant%2?x:y)%2===0;accent=dx===0||x===4;break
    case 'solid':on=true;accent=corner||dx===1&&dy===1;break
    case 'wings':on=dx<2&&dy+dx>=1||corner;accent=corner||dx===1&&dy===1;break
    case 'steps':on=dx+dy<=2;accent=dx+dy===1;break
    case 'bars':on=dy===0||x===4&&dy===1;accent=dx===1;break
    case 'gates':on=edge||dx===1&&dy===1;accent=dx===1;break
    default:on=edge;accent=/угл|corner/.test(s)?(corner||(variant%3===1&&dy===0&&dx===1)||(variant%3===2&&dx===0&&dy===1)):variant%3===0?corner:variant%3===1?dx===1:dx===0&&dy!==1
   }
   if(!on)return '.'
   return accent?b:a
  })
  const defaultPos=h===1?[[0,8],[8,0],[0,7]][variant%3]:
   [[4,length-5],[length-9,length-1],[0,8],[0,length-1]][variant%4]
  for(const role of ['I','X'])if(prefs[role]!=null)grid[prefs[role]]=role
  for(const [i,role] of ['I','X'].entries()){
   if(role in prefs)continue
   const pos=[defaultPos[i],i?length-1:0,i?length-5:4].find(j=>!['I','X'].includes(grid[j]))
   grid[pos]=role
  }
  const choice=shape||['line','middle','cross','columns'][Math.floor(variant/3)]
  function score(i){
   const x=Math.abs(i%9-4),y=Math.abs(Math.floor(i/9)-(h-1)/2)
   const d=x+y
   switch(choice){
    case 'cross':return (x===0||y===(h%2?0:.5)?0:10)+d
    case 'diamond':return Math.abs(d-Math.max(1,Math.min((h-1)/2,Math.ceil(n/4))))+d*.01
    case 'diagonal':return Math.abs(i%9-4-(Math.floor(i/9)-(h-1)/2))+.1*d
    case 'columns':return x*6+y
    case 'middle':return x*x+y*y*2
    default:return x+6*y+(h%2===0&&n<=9&&Math.floor(i/9)>=h/2?5:0)
   }
  }
  const indices=grid.map((_,i)=>i).filter(i=>grid[i]!=='I'&&grid[i]!=='X')
  const itemScore=i=>score(i)+(!shape&&grid[i]!=='.'?9:0)+
   (shape==='middle'&&variant>=8?Math.abs(i%9-4)*1.5:0)
  indices.sort((i,j)=>itemScore(i)-itemScore(j)||(variant%2?j-i:i-j))
  for(const i of indices.slice(0,n))grid[i]='T'
  const panes=indices.slice(n).filter(i=>grid[i]!=='.')
  if(!noGlass&&a!==b&&panes.length>1){
   if(!grid.includes(a))grid[panes[0]]=a
   if(!grid.includes(b))grid[panes.at(-1)]=b
  }
  if(candidates.some(o=>o.key===grid.join('')))continue
  const imbalance=grid.filter((v,i)=>v!==grid[i+8-2*(i%9)]).length
  const accents=panes.filter(i=>a!==b&&grid[i]===b).length
  const quality=100-imbalance-(choice==='columns'&&n>=h-1?6:0)-30*Math.abs(accents/Math.max(1,panes.length)-ratio)
    -20*Math.abs(panes.length/length-.46)-(shape||choice==='line'?0:2)
  candidates.push({grid,pattern,quality,key:grid.join('')})
 }
 // Prefer balanced colours and symmetry, then maximise visual distance from prior picks.
 const picks=[]
 while(picks.length<3&&candidates.length){
  const rank=c=>c.quality+(picks.length?Math.min(...picks.map(p=>
   48*c.grid.filter((v,i)=>p.grid[i]!==v).length/length+(p.pattern!==c.pattern?15:0))):0)
  candidates.sort((x,y)=>rank(y)-rank(x))
  picks.push(candidates.shift())
 }
 return {title,options:picks.map(p=>p.grid),labels:picks.map(p=>labels[p.pattern]),
  palette:noGlass?[]:[...new Set([a,b])],theme:noGlass?4:-1,n,h}
}
