// Keep uploaded image drafts in memory until staff saves the game.
export async function prepareGameImage(file: File, kind: 'cover'|'banner'|'setup' = 'cover', production = false): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw Error('รองรับเฉพาะ JPG, PNG และ WebP');
  if (file.size > 8 * 1024 * 1024) throw Error('รูปใหญ่เกิน 8 MB');
  const url=URL.createObjectURL(file);
  try {
    const image=new Image();
    image.src=url;
    await image.decode();
    const canvas=document.createElement('canvas');
    const context=canvas.getContext('2d');
    if (!context) throw Error('เบราว์เซอร์นี้แปลงรูปไม่ได้');
    const width=kind==='cover'?900:kind==='banner'?1280:1200;
    const height=kind==='cover'?900:kind==='banner'?560:1200;
    const initialScale=Math.min(1,width/image.naturalWidth,height/image.naturalHeight);
    const maxLength=production?400_000:120_000;
    for(const reduction of [1,0.85,0.7,0.55,0.4]){
      const scale=initialScale*reduction;
      canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
      canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
      context.clearRect(0,0,canvas.width,canvas.height);
      context.drawImage(image,0,0,canvas.width,canvas.height);
      for(const quality of [0.86,0.75,0.62,0.5]){
        const dataUrl=canvas.toDataURL('image/webp',quality);
        if(dataUrl.startsWith('data:image/webp;') && dataUrl.length<=maxLength)return dataUrl;
      }
    }
    throw Error('รูปมีรายละเอียดมากเกินไป กรุณาใช้ไฟล์เล็กลงหรือวาง URL');
  } finally {URL.revokeObjectURL(url);}
}
