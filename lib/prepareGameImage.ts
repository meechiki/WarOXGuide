// Smart compression: keep the aspect ratio and alpha, limit document payload.
export type ImageKind = 'cover'|'banner'|'setup'|'homeHero'|'pageBanner'|'icon'|'art';
const specs: Record<ImageKind,{width:number;height:number;quality:number;budget:number}> = {
 cover:{width:900,height:900,quality:.85,budget:180_000},
 banner:{width:1280,height:560,quality:.90,budget:250_000},
 setup:{width:1200,height:1200,quality:.95,budget:400_000},
 homeHero:{width:1964,height:1324,quality:.90,budget:500_000},
 pageBanner:{width:1242,height:444,quality:.90,budget:250_000},
 icon:{width:256,height:256,quality:.95,budget:150_000},
 art:{width:900,height:900,quality:.90,budget:250_000},
};
export const MAX_IMAGE_DATA_LENGTH = 800_000;
export function imageBytes(value:string) {
 const payload=value.split(',')[1]||'';
 return Math.floor(payload.length*3/4)-(payload.endsWith('==')?2:payload.endsWith('=')?1:0);
}
export async function prepareSmartImage(file: Blob, kind: ImageKind, compact=false):Promise<string> {
 if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw Error('รองรับเฉพาะ JPG, PNG และ WebP');
 if (file.size>10*1024*1024) throw Error('รูปใหญ่เกิน 10 MB');
 const spec=specs[kind];
 const url=URL.createObjectURL(file);
 try{
  const image=new Image();
  image.src=url;
  await image.decode();
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('2d');
  if(!context)throw Error('เบราว์เซอร์นี้แปลงรูปไม่ได้');
  const initialScale=Math.min(1,spec.width/image.naturalWidth,spec.height/image.naturalHeight);
  const budget=compact?Math.min(spec.budget,85_000):spec.budget;
  for(const reduction of [1,.9,.8,.7,.6,.5,.4]){
   const scale=initialScale*reduction;
   canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
   canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
   context.clearRect(0,0,canvas.width,canvas.height);
   context.drawImage(image,0,0,canvas.width,canvas.height);
   for(const quality of [spec.quality,.82,.72,.62,.52]){
    const data=canvas.toDataURL('image/webp',Math.min(spec.quality,quality));
    if(!data.startsWith('data:image/webp;'))throw Error('เบราว์เซอร์นี้ไม่รองรับการแปลง WebP');
    if(data.length<=MAX_IMAGE_DATA_LENGTH && imageBytes(data)<=budget)return data;
   }
  }
  throw Error('รูปมีรายละเอียดมากเกินไป กรุณาใช้ไฟล์เล็กลงหรือวาง URL');
 }finally{URL.revokeObjectURL(url);}
}
export function prepareGameImage(file:File,kind:'cover'|'banner'|'setup'='cover',production=false){
 return prepareSmartImage(file,kind,!production);
}
