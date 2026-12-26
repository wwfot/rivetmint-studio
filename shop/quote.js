'use strict'
// Inputs mirror the integer operations used by the server's ProMarket.
globalThis.mintQuote=function(base,qty,sold,units,hot,cfg){
 const c=cfg||{'global-limit':4096,'floor-percent':60,'level-step':1000,'level-bonus':2,'hot-bonus':25}
 const level=Math.min(10,Math.floor(units/c['level-step']))
 const pressure=Math.floor((2*sold+qty-1)*(100-c['floor-percent'])/(2*c['global-limit']))
 const bonus=level*c['level-bonus']+(hot?c['hot-bonus']:0)
 const price=Math.max(1,Math.floor(base*(100-pressure+bonus)/100))
 return {price,total:qty*price,level,bonus}
}
