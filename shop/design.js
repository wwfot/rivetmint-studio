// Local, deterministic RU/EN intent parser. Output uses the MintSupply 0.2 layout alphabet.
window.mintDesign = function mintDesign(text, current, t) {
 const title=text.match(/[«“"]([^»”"]+)[»”"]/u)?.[1]?.trim()
 const s=text.toLowerCase().replace(/ё/g,'е').replace(/[«“"][^»”"]+[»”"]/gu,' ')
  .replace(/(^|[^а-яa-z])(один|одна|one|два|две|two|три|three|четыре|four|пять|five|шесть|six|семь|seven|восемь|eight|девять|nine)(?=\s+(?:ряд|строк|товар|предмет|ресурс|позици|row|item|offer|product|слот|slot))/gu,
   (_,prefix,n)=>prefix+[null,/один|одна|one/,/два|две|two/,/три|three/,/четыре|four/,/пять|five/,/шесть|six/,/семь|seven/,/восемь|eight/,/девять|nine/].findIndex(x=>x?.test(n)))
 const error=(ru,en)=>{throw new Error(t(ru,en))}
 if(title?.length>28)error('Название меню должно быть до 28 символов.','Keep the title within 28 characters.')
 const slots=s.match(/(\d+)\s*(?:слот|яче|мест|slot|cell)/)?.[1]??s.match(/^\s*(9|18|27|36|45|54)\s*$/)?.[1]
 const height=s.match(/(\d+)\s*(?:ряд|строк|row)/)?.[1]??s.match(/9\s*[xх×*]\s*(\d+)/)?.[1]??s.match(/(\d+)\s*[xх×*]\s*9\b/)?.[1]
 const big=/больш|двойн|double|large|big chest/.test(s)
 const small=/маленьк|малый|обычный сундук|small|single chest/.test(s)
 const h=Number(height??(slots!=null?+slots/9:big?6:small?3:current.height))
 if(!Number.isInteger(h)||h<1||h>6||(slots!=null&&h*9!==Number(slots)))
  error('Выберите от 1 до 6 рядов или 9, 18, 27, 36, 45, 54 слота.','Choose 1–6 rows or 9, 18, 27, 36, 45, 54 slots.')
 const items=s.match(/(\d+)\s*(?:товар|предмет|ресурс|позици|лотов|item|offer|product|good)/)?.[1]??s.match(/(?:товар\w*|товаров|items?|offers?)\s*[:=]\s*(\d+)/)?.[1]
 const colors=[['B',/голуб|син(?:ий|яя|ее|ие|юю|им|их|ей|его|ем|ю|ева)|бирюз|лед|морск|океан|зимн|blue|ice|ocean|cyan|frost/],
  ['G',/зелен|лайм|лесн|\bforest|(?:^|\s)лес(?:[,.\s]|$)|мятн|изумруд|природ|green|lime|mint|jungle/],
  ['A',/оранж|золот|янтар|лав[аы]|огнен|закат|огонь|orange|amber|gold|sunset|fire|lava/],
  ['K',/темн|черн|ночь|ночн|обсидиан|угольн|dark|black|night|obsidian/]]
 const palette=colors.map(([id,re])=>({id,index:s.search(re)})).filter(c=>c.index>=0).sort((a,b)=>a.index-b.index).map(c=>c.id)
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
 if(!(title||slots||height||items||big||small||palette.length||noGlass||style||shape||Object.keys(prefs).length))
  error('Уточните описание. Например, «27 слотов, синяя рамка, 5 товаров».','Try a size, colour or layout, e.g. “27 slots, blue border, 5 items”.')
 if(prefs.I!=null&&prefs.I===prefs.X)error('Баланс и выход попали в одну ячейку. Укажите разные места.','Choose different positions for balance and exit.')
 const length=h*9,capacity=Math.min(current.available,length-Number(prefs.I!==null)-Number(prefs.X!==null))
 const n=items==null?Math.min(current.count||5,capacity):Number(items)
 if(n<1||n>capacity)error('В эту раскладку можно поставить от 1 до '+capacity+' товаров. Проверьте размер и список ресурсов.','This layout supports 1–'+capacity+' offers. Check size and catalogue.')
 const a=palette[0]||'B',b=palette[1]||a
 const options=[]
 for(let variant=0;variant<9&&options.length<3;variant++){
  const pattern=noGlass?'empty':style||['frame','corners','checks'][variant%3]
  const grid=Array.from({length},(_,i)=>{
   const x=i%9,y=Math.floor(i/9),side=x===0||x===8,end=y===0||y===h-1
   const on={frame:side||end,corners:side&&end,checks:true,stripes:y%2===0,sides:side,minimal:side&&end,solid:true,empty:false}[pattern]
   if(!on)return '.'
   if(pattern==='checks')return (x+y)%2?a:palette[1]||'.'
   if(pattern==='frame'&&/угл|corner/.test(s))return side&&end?b:a
   return (variant%3===0?side&&end:variant%3===1?(x+y)%2:side)?b:a
  })
  const defaultPos=h===1?[0,8]:[[4,length-5],[length-9,length-1],[0,8]][variant%3]
  for(const role of ['I','X'])if(prefs[role]!=null)grid[prefs[role]]=role
  for(const [i,role] of ['I','X'].entries()){
   if(role in prefs)continue
   const pos=[defaultPos[i],i?length-1:0,i?length-5:4].find(j=>!['I','X'].includes(grid[j]))
   grid[pos]=role
  }
  function score(i){
   const x=Math.abs(i%9-4),y=Math.abs(Math.floor(i/9)-(h-1)/2)
   const d=x+y,choice=shape||['line','middle','columns'][variant%3]
   switch(choice){
    case 'cross':return (x===0||y===(h%2?0:.5)?0:10)+d
    case 'diamond':return Math.abs(d-Math.max(1,Math.min((h-1)/2,Math.ceil(n/4))))+d*.01
    case 'diagonal':return Math.abs(i%9-4-(Math.floor(i/9)-(h-1)/2))+.1*d
    case 'columns':return x*6+y
    case 'middle':return x*x+y*y*2
    default:return x+6*y
   }
  }
  const indices=grid.map((_,i)=>i).filter(i=>grid[i]!=='I'&&grid[i]!=='X')
  indices.sort((i,j)=>score(i)-score(j)||(variant%2?j-i:i-j))
  for(const i of indices.slice(0,n))grid[i]='T'
  if(!options.some(other=>other.join('')===grid.join('')))options.push(grid)
 }
 return {title,options,theme:noGlass?4:'BGAK'.indexOf(a),n,h}
}
