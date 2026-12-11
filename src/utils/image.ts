/**
 * Checks whether a File is an image across all OSes (handles empty MIME types on some mobile/desktop pickers).
 */
export function isImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) return true;
  return /\.(png|jpe?g|gif|webp|heic|heif|avif|bmp|svg)$/i.test(file.name);
}

/**
 * Compresses and resizes an uploaded image file so it fits comfortably within
 * iOS Safari / mobile WebView 5MB localStorage limits while remaining crisp.
 */
export async function compressImageFile(
  file: File,
  options: { maxDimension?: number; quality?: number } = {}
): Promise<string> {
  if (!isImageFile(file)) {
    throw new Error('Unsupported image file');
  }

  const { maxDimension = 960, quality = 0.82 } = options;

  const readAsDataUrl = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to read image file'));
        }
      };
      reader.onerror = () => reject(reader.error || new Error('FileReader error'));
      reader.readAsDataURL(blob);
    });

  // Fallback raw data URL if SVG
  if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
    return readAsDataUrl(file);
  }

  return new Promise((resolve, reject) => {
    const objectUrl =
      typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
        ? URL.createObjectURL(file)
        : null;
    const img = new Image();

    const cleanup = () => {
      if (objectUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        try {
          URL.revokeObjectURL(objectUrl);
        } catch {
          // ignore
        }
      }
    };

    img.onload = async () => {
      try {
        const naturalWidth = img.naturalWidth || img.width;
        const naturalHeight = img.naturalHeight || img.height;

        if (!naturalWidth || !naturalHeight) {
          cleanup();
          resolve(await readAsDataUrl(file));
          return;
        }

        const scale = Math.min(1, maxDimension / Math.max(naturalWidth, naturalHeight));
        const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
        const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          cleanup();
          resolve(await readAsDataUrl(file));
          return;
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const isPng = file.type === 'image/png' || /\.png$/i.test(file.name);
        let dataUrl = '';
        if (isPng && targetWidth <= 640 && targetHeight <= 640) {
          dataUrl = canvas.toDataURL('image/png');
        } else {
          const jpegCanvas = document.createElement('canvas');
          jpegCanvas.width = targetWidth;
          jpegCanvas.height = targetHeight;
          const jCtx = jpegCanvas.getContext('2d');
          if (jCtx) {
            jCtx.fillStyle = '#FFFFFF';
            jCtx.fillRect(0, 0, targetWidth, targetHeight);
            jCtx.drawImage(img, 0, 0, targetWidth, targetHeight);
            dataUrl = jpegCanvas.toDataURL('image/jpeg', quality);
          } else {
            dataUrl = canvas.toDataURL('image/jpeg', quality);
          }
        }

        cleanup();
        resolve(dataUrl);
      } catch {
        cleanup();
        try {
          resolve(await readAsDataUrl(file));
        } catch (err) {
          reject(err);
        }
      }
    };

    img.onerror = async () => {
      cleanup();
      try {
        resolve(await readAsDataUrl(file));
      } catch (err) {
        reject(err);
      }
    };

    if (objectUrl) {
      img.src = objectUrl;
    } else {
      readAsDataUrl(file)
        .then((raw) => {
          img.src = raw;
        })
        .catch(reject);
    }
  });
}
