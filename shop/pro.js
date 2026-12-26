(()=>{
'use strict'
const el=id=>document.getElementById(id),t=(ru,en)=>document.documentElement.lang==='ru'?ru:en
const base=el('base'),slider=el('quantity'),say=s=>el('receipt').textContent=s
const start=el('receipt').textContent
let sold=0,own=0,units=0,wallet=0,round=1
function render(){
 const remaining=Math.min(512-own,4096-sold),valid=base.checkValidity()
 slider.max=Math.max(1,remaining);slider.disabled=!remaining
 const quantity=remaining?Number(slider.value):0,hot=round%2===1
 const quote=(n,q)=>mintQuote(valid?+base.value:1,q,n,units,hot)
 const current=quote(sold,Math.max(1,quantity))
 el('rate').textContent=valid&&remaining?current.price:'—'
 el('heat').textContent=hot?t('Спрос +25%','Demand +25%'):t('Обычный спрос','Regular demand')
 el('supply-sold').textContent=t('Склад ','Stock ')+sold+' / 4096'
 el('limit').textContent=t('Ваш лимит ','Your limit ')+own+' / 512'
 el('level').textContent=t('Смена ','Round ')+round+t(' · Ур. ',' · Lv. ')+current.level
 el('batch').textContent=quantity
 el('total').textContent=valid&&remaining?current.total:0
 el('wallet').textContent=wallet
 el('sell').disabled=!valid||!remaining
 el('rivals').disabled=sold>=4096
 const y=price=>128-116*price/((valid?+base.value:1)*1.5)
 let line=''
 for(let i=0;i<=80;i++){
  const h=y(quote(Math.floor(i*4095/80),1).price)
  line+=(i?'H'+(i*6)+'V':'M0 ')+h
 }
 el('area').setAttribute('d',line+'V138H0Z')
 el('line').setAttribute('d',line)
 const x=480*sold/4096,cy=y(quote(Math.min(4095,sold),1).price)
 el('cross').setAttribute('d','M'+x+' 0V138')
 el('point').setAttribute('cx',x);el('point').setAttribute('cy',cy)
 return {quantity,total:current.total,remaining,valid}
}
base.oninput=slider.oninput=()=>{render();say(base.checkValidity()?start:t('Введите целую цену от 1 до 1 000 000.','Enter a whole price from 1 to 1,000,000.'))}
el('sell').onclick=()=>{
 const {quantity,total,remaining,valid}=render()
 if(!valid||!remaining)return
 sold+=quantity;own+=quantity;units+=quantity;wallet+=total
 const next=render()
 say(t('Продано ','Sold ')+quantity+' · +'+total+(next.remaining?'':t('. Лимит исчерпан. Начните новую смену.','. Limit reached. Start another rotation.')))
}
el('rivals').onclick=()=>{
 sold=Math.min(4096,sold+512)
 say(render().remaining?t('Склад пополнился. Цена пересчитана.','New deliveries received. Quote updated.'):t('Лимит исчерпан. Начните новую смену.','Limit reached. Start another rotation.'))
}
el('rotate').onclick=()=>{
 sold=own=0;round++;render()
 say(t('Лимиты обновлены. В демо спрос на железо повышается через смену.','Limits reset. In this demo iron is in demand every other rotation.'))
}
el('reset-sim').onclick=()=>{
 sold=own=units=wallet=0;round=1;base.value=100;slider.max=512;slider.value=64
 render();say(start)
}
render()
})()
