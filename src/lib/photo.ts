/** Shrinks a photograph to a JPEG that loads fast on a phone. Redrawing it also drops the hidden location data. */
export async function preparePhoto(file: File, side: number): Promise<Blob> {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, side / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#fff'; // transparent images would turn black
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return new Promise((done, fail) => canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('photo'))), 'image/jpeg', 0.78));
}
