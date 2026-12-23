// Store small, resized images with the game document in Firestore. This works
// on the no-cost plan and persists across devices without a Storage bucket.
export async function prepareGameImage(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw Error('รองรับเฉพาะ JPG, PNG และ WebP');
  if (file.size > 8 * 1024 * 1024) throw Error('รูปใหญ่เกิน 8 MB');

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = objectUrl;
    await image.decode();
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw Error('เบราว์เซอร์นี้แปลงรูปไม่ได้');
    // Keep each image below ~100 KiB so a game with several setup images
    // remains safely under Firestore's 1 MiB document limit.
    for (const side of [1200, 960, 720, 540, 400]) {
      const scale = Math.min(1, side / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.8, 0.65, 0.5]) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length <= 120_000) return dataUrl;
      }
    }
    throw Error('รูปมีรายละเอียดมากเกินไป กรุณาใช้รูปที่เล็กลงหรือวาง URL');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
