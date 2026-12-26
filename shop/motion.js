// Parallel to mint.supply.Motion. A frame changes stained glass only.
(function(root){
'use strict'
const palettes={ice:'KDCBW',ruby:'KFRAY',forest:'KNGYW',sunset:'PRAHY',lilac:'KPMHW'}
const trails={off:'',orbit:'43210',duet:'43210',wave:'2343210',pulse:'3210',rain:'4310',aurora:'0011223343322110'}
const glass=c=>!'.TIX'.includes(c)
function spiral(cells){
 const slots=[]
 const add=(x,y)=>{const i=y*9+x;if(glass(cells[i]))slots.push(i)}
 for(let l=0,r=8,t=0,b=cells.length/9-1;t<=b&&l<=r;l++,t++,r--,b--){
  for(let x=l;x<=r;x++)add(x,t)
  for(let y=t+1;y<=b;y++)add(r,y)
  if(t<b)for(let x=r-1;x>=l;x--)add(x,b)
  if(l<r)for(let y=b-1;y>t;y--)add(l,y)
 }
 return slots
}
function compile(cells,mode,palette,reverse){
 const original=Array.from(cells),slots=spiral(original),n=slots.length,h=original.length/9
 const first=original.find(c=>glass(c)&&!'KSLW'.includes(c))||'-'
 const auto='RF'.includes(first)?'ruby':'AY'.includes(first)?'sunset':'GN'.includes(first)?'forest':'PMH'.includes(first)?'lilac':'ice'
 const colors=palettes[palette]||palettes[auto],trail=trails[mode]
 const period=({wave:14,pulse:12,rain:h+6,aurora:16,off:1})[mode]||Math.max(1,n)
 const mod=i=>((i%period)+period)%period
 const frames=Array.from({length:period},()=>original.slice())
 slots.forEach((slot,rank)=>{
  const x=slot%9,y=Math.floor(slot/9)
  const phase=({wave:x+y,pulse:Math.abs(x-4)+Math.floor(Math.abs(2*y-h+1)/2),rain:y+(x*7+x*x*3)%11,aurora:x+2*y})[mode]??rank
  frames.forEach((frame,i)=>{
   const f=reverse?-i:i
   let d=mod(f-phase)
   if(mode==='duet')d=Math.min(d,mod(f-rank-Math.floor(n/2)))
   if(d<trail.length)frame[slot]=colors[trail[d]]
  })
 })
 return {slots,frames,colors}
}
root.MintMotion={compile,palettes}
})(globalThis)
