// Original 16 × 16 item sprites shared by the concept pages.
window.relic = (() => {
  const motifs = {
    sword:['             ddw','            dbbw','           dbbaw','          dbbaw','         dbbaw','        dbbaw','       dbbaw','   gg dbbaw','   ghgbbaw','    gggaw g','     gbgghg','    kg gaag','   khk  gg','  khk',' ghk',' gg'],
    bow:['          ggggg','        ggkbbkg','      ggkkggkgw','     gkkgg  kgw','     gkg    kgw','     gkg    gg','    gkgg   gw','    gbg   gw','    ggkg gw','   gg gkgw','  gg   gw',' gg   gw','dg   gw','dggggw','w'],
    staff:['        d  w','       gbgbg','      gbwdbg','     ggbbbag','      gagag','      gggg','       gg','      gh','     gk','    gk','   gk','  gk',' gh','gbg',' g'],
    gem:['       w','      wdd','     wddbb','    wddbbba','   wddbbbaaa','  wddbbbbbaaa','  wdbbbbbbaaa','   dbbbbbaaa','    dbbbaaa','     daaaa','      daa','       a'],
    key:['          gggg','         ghwwhg','        ghgbbdg','        ghgbaag','        ghggggg','       ghgggg','      ghgg','     ghgg','    ghgg','   ghggg','  ghggg',' ghgg gg',' ghggg','  gggg'],
    chest:['','  gggggggggggg',' ghhhhhhhhhhhhg',' gkkkkkkkkkkkkg',' gkaaaaaaaaakkg',' gkkkkkkkkkkkkg','gggggggggggggggg','gahhaagwwgaahhag','gkkkkkgddgkkkkkg','gkkaakgbbgkaakkg','gkkkkkggggkkkkkg','gakkkaaaaaakkakg',' gggggggggggggg',' gg          gg'],
    wing:['w','ww            w','wdww        wdw','wdddww    wdddw',' wdbbddwwddbbw','  wdbbbddbbbw',' ggwdbgaagbdwgg','  ggggwbbwgggg','    ggwddwgg','     ggaagg','      gbbg','       gg']
  };
  return (key,tint=0) => {
    const [d,b,a]=[['#96eeff','#3da5ff','#21379d'],['#9bffda','#1ed995','#066753'],['#e5c4ff','#ab6bff','#6023a4'],['#ffcc7b','#f85e31','#862639']][tint];
    const colors={w:'#fffde8',d,b,a,g:'#c68030',h:'#ffdc80',k:'#83451d'};
    const pixels={};
    motifs[key].forEach((row,y)=>[...row].forEach((pixel,x)=>{
      if(colors[pixel])pixels[pixel]=(pixels[pixel]||'')+'M'+x+' '+y+'h1v1h-1z';
    }));
    return '<svg class="relic" aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges">'+Object.entries(pixels).map(([k,path])=>'<path fill="'+colors[k]+'" d="'+path+'"/>').join('')+'</svg>';
  };
})();
