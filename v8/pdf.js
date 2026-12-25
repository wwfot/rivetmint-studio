/* A4 estimates, rendered with the local Manrope font. The PDF contains
   high-resolution page images, so Cyrillic and special symbols travel intact. */
window.rmDownload=async function(source,total,ru){
 await document.fonts.ready
 const t=(r,e)=>ru?r:e
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.width=1488;canvas.height=2105;ctx.scale(2,2)
 const pages=[],width=744
 const font=(size,w=550)=>ctx.font=w+' '+size+'px RM, sans-serif'
 const label=(s,x,y,color='#111b28')=>{ctx.fillStyle=color;ctx.fillText(s,x,y)}
 const band=(y,h,c)=>{ctx.fillStyle=c;ctx.fillRect(0,y,width,h)}
 let y
 const begin=()=>{
  band(0,1053,'#fff');band(0,9,'#2374ed')
  font(24,800);label('RivetMint',52,66);font(14)
  label(new Date().toLocaleDateString(ru?'ru-RU':'en-GB'),590,65)
  if(!pages.length){
   band(95,130,'#e5f2ff')
   font(20,660);label(t('Предварительная смета','Project estimate'),52,139)
   font(33,760);label(total,52,191,'#125fc3')
   y=265
  }else y=116
 }
 const finish=()=>{
  band(965,1,'#c4d2e0');font(13,580)
  label(t('Уточним сроки и стоимость после согласования объёма работ.','We confirm timing and cost after agreeing on the scope.'),52,993)
  label('discord.gg/U5yGSvmCv',52,1021,'#1260d2');label(String(pages.length+1),665,1021)
  pages.push(Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.92).split(',')[1]),ch=>ch.charCodeAt(0)))
 }
 begin()
 for(const paragraph of source.split('\n\n').slice(1,-2)){
  let head=true
  for(const str of paragraph.split('\n')){
   const set=()=>font(head?18:15,head?750:520);set()
   let line=''
   const draw=()=>{
    if(y>(head?893:939)){finish();begin();set()}
    label(line,52,y,head?'#102136':'#34465b');y+=head?30:23;line=''
   }
   for(const word of str.split(/\s+/)){
    if(line&&ctx.measureText(line+' '+word).width>634)draw()
    if(line)line+=' '
    for(const c of word){if(ctx.measureText(line+c).width>634)draw();line+=c}
   }
   draw();head=false
  }
  y+=15
 }
 finish()
 const data=[],offsets=[0],utf=new TextEncoder()
 let size=0
 function append(v){const bytes=typeof v==='string'?utf.encode(v):v;data.push(bytes);size+=bytes.length}
 function obj(i,def,stream){
  offsets[i]=size;append(i+' 0 obj\n<< '+def+(stream?' /Length '+stream.length:'')+' >>\n')
  if(stream){append('stream\n');append(stream);append('\nendstream\n')}
  append('endobj\n')
 }
 append('%PDF-1.4\n')
 obj(1,'/Type /Catalog /Pages 2 0 R')
 obj(2,'/Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(i*3+3)+' 0 R').join(' ')+']')
 pages.forEach((img,i)=>{
  const n=3*i+3
  obj(n,'/Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Frame '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R')
  obj(n+1,'/Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Width 1488 /Height 2105',img)
  obj(n+2,'',utf.encode('q 595 0 0 842 0 0 cm /Frame Do Q'))
 })
 const start=size
 append('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
 for(const offset of offsets.slice(1))append(String(offset).padStart(10,'0')+' 00000 n \n')
 append('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(data,{type:'application/pdf'}));a.download='RivetMint-'+new Date().toISOString().slice(0,10)+'.pdf'
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
