/**
 * Client-side Canvas Image Compressor
 * Resizes large camera photos (e.g. 5MB) into high-quality compressed Base64 (~30-60KB)
 * target width/height: 600x600, quality 0.8
 */

export interface CompressResult {
  dataUrl: string;
  originalSize: number;
  compressedSize: number;
}

export function compressImage(
  file: File,
  maxWidth = 600,
  maxHeight = 600,
  quality = 0.8
): Promise<CompressResult> {
  return new Promise((resolve, reject) => {
    // 1. File Type & Extension Validation
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const fileType = (file.type || '').toLowerCase();
    const fileName = (file.name || '').toLowerCase();
    const validExts = ['.jpg', '.jpeg', '.png', '.webp'];
    const hasValidExt = validExts.some(ext => fileName.endsWith(ext));

    if (!validTypes.includes(fileType) && !hasValidExt) {
      return reject(new Error('INVALID_TYPE'));
    }

    // 2. File Size Validation (3 MB max original input)
    if (file.size > 3 * 1024 * 1024) {
      return reject(new Error('FILE_TOO_LARGE'));
    }

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;

      // Calculate aspect ratio for 600x600 bounds
      if (width > maxWidth || height > maxHeight) {
        if (width > height) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        } else {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return reject(new Error('CANVAS_ERROR'));
      }

      // High-quality canvas scaling
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      // Output as JPEG at 0.8 quality
      const outputType = 'image/jpeg';
      const dataUrl = canvas.toDataURL(outputType, quality);

      resolve({
        dataUrl,
        originalSize: file.size,
        compressedSize: Math.round((dataUrl.length * 3) / 4)
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('DECODE_ERROR'));
    };

    img.src = objectUrl;
  });
}
