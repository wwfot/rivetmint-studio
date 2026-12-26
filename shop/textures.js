// Only read explicitly selected PNGs. Never load Java classes or extract to disk.
window.readChestArt=async (file,wanted)=>{
 if(file.size>268435456)throw Error('size')
 const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer)
 const word=i=>view.getUint16(i,true),num=i=>view.getUint32(i,true)
 let end=bytes.length-22
 while(end>=0&&end>=bytes.length-65557&&num(end)!==0x06054b50)end--
 if(end<0||num(end)!==0x06054b50)throw Error('zip')
 let pos=num(end+16),total=0
 const decoder=new TextDecoder(),images=new Map()
 for(let n=0;n<word(end+10);n++){
  if(num(pos)!==0x02014b50)throw Error('index')
  const method=word(pos+10),len=num(pos+20),size=num(pos+24),nameLen=word(pos+28),local=num(pos+42)
  let name=decoder.decode(bytes.subarray(pos+46,pos+46+nameLen))
  pos+=46+nameLen+word(pos+30)+word(pos+32)
  const prefix='assets/minecraft/textures/'
  if(!name.startsWith(prefix)||!name.endsWith('.png'))continue
  name=name.slice(prefix.length,-4)
  if(!wanted.has(name)||images.has(name)||size>4194304||![0,8].includes(method))continue
  if(num(local)!==0x04034b50)throw Error('entry')
  const start=local+30+word(local+26)+word(local+28)
  let stream=new Blob([bytes.subarray(start,start+len)]).stream()
  if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
  const reader=stream.getReader(),data=new Uint8Array(size)
  let used=0
  while(true){
   const part=await reader.read()
   if(part.done)break
   data.set(part.value,used);used+=part.value.length
  }
  if(used!==size||size<24)continue
  const head=new DataView(data.buffer)
  if(head.getUint32(0)!==0x89504e47||head.getUint32(12)!==0x49484452)continue
  const width=head.getUint32(16),height=head.getUint32(20)
  if(!width||width!==height||width>2048||(total+=width*height)>12582912)continue
  const png=await createImageBitmap(new Blob([data],{type:'image/png'}))
  images.set(name,png)
 }
 if(!images.size)throw Error('empty')
 return images
}
