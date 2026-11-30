/**
 * src/utils/webpCompressor.ts
 * ============================================================================
 * Utilitas Kompresor Gambar ke Format WebP Menggunakan HTML5 <canvas>
 *
 * Menerima file gambar (.jpg, .jpeg, .png), mengubah ukurannya secara
 * proporsional apabila melebihi maxWidth (default 1200px), lalu mengonversinya
 * menjadi data URL berformat image/webp yang ringan beserta perbandingan
 * ukuran file sebelum dan sesudah kompresi (dalam KB).
 * ============================================================================
 */

export interface WebPCompressionResult {
  webpDataUrl: string;
  originalSizeKB: number;
  compressedSizeKB: number;
}

/**
 * Menghitung ukuran byte dari string Data URL Base64 dalam satuan KB.
 */
function calculateDataUrlSizeKB(dataUrl: string): number {
  const base64Index: number = dataUrl.indexOf(',');
  if (base64Index === -1) return 0;
  const base64String: string = dataUrl.slice(base64Index + 1);
  const padding: number = base64String.endsWith('==')
    ? 2
    : base64String.endsWith('=')
    ? 1
    : 0;
  const byteLength: number = (base64String.length * 3) / 4 - padding;
  return Math.max(1, Math.round((byteLength / 1024) * 10) / 10);
}

/**
 * Mengompresi File gambar (.jpg, .jpeg, .png, dll.) menjadi format WebP.
 *
 * @param file File gambar input dari elemen <input type="file">
 * @param quality Kualitas kompresi WebP antara 0.1 hingga 1.0 (default: 0.8)
 * @param maxWidth Lebar maksimum gambar dalam piksel (default: 1200)
 */
export function compressImageToWebP(
  file: File,
  quality: number = 0.8,
  maxWidth: number = 1200
): Promise<WebPCompressionResult> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('File yang dipilih bukan merupakan file gambar yang valid.'));
      return;
    }

    const originalSizeKB: number = Math.max(
      1,
      Math.round((file.size / 1024) * 10) / 10
    );

    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error('Gagal membaca file gambar.'));
    };

    reader.onload = (event: ProgressEvent<FileReader>) => {
      const resultUrl = event.target?.result;
      if (typeof resultUrl !== 'string') {
        reject(new Error('Hasil pembacaan file tidak valid.'));
        return;
      }

      const img = new Image();
      img.onerror = () => {
        reject(new Error('Gagal memuat objek gambar untuk dikompresi.'));
      };

      img.onload = () => {
        let targetWidth: number = img.naturalWidth || img.width;
        let targetHeight: number = img.naturalHeight || img.height;

        // Ubah ukuran secara proporsional jika melebihi maxWidth
        if (targetWidth > maxWidth) {
          const scaleFactor: number = maxWidth / targetWidth;
          targetWidth = Math.round(targetWidth * scaleFactor);
          targetHeight = Math.round(targetHeight * scaleFactor);
        }

        const canvas: HTMLCanvasElement = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx: CanvasRenderingContext2D | null = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context tidak tersedia di browser ini.'));
          return;
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const clampedQuality: number = Math.min(1, Math.max(0.1, quality));
        const webpDataUrl: string = canvas.toDataURL('image/webp', clampedQuality);
        const compressedSizeKB: number = calculateDataUrlSizeKB(webpDataUrl);

        resolve({
          webpDataUrl,
          originalSizeKB,
          compressedSizeKB,
        });
      };

      img.src = resultUrl;
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Mengonversi URL aset gambar lokal (misalnya dari src/assets/*.png atau *.jpg)
 * menjadi format WebP di browser menggunakan HTML5 <canvas>.
 */
export function compressAssetUrlToWebP(
  imageUrl: string,
  knownOriginalKB: number = 500,
  quality: number = 0.8,
  maxWidth: number = 1200
): Promise<WebPCompressionResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onerror = () => {
      reject(new Error(`Gagal memuat aset gambar dari URL: ${imageUrl}`));
    };

    img.onload = () => {
      let targetWidth: number = img.naturalWidth || img.width;
      let targetHeight: number = img.naturalHeight || img.height;

      if (targetWidth > maxWidth) {
        const scaleFactor: number = maxWidth / targetWidth;
        targetWidth = Math.round(targetWidth * scaleFactor);
        targetHeight = Math.round(targetHeight * scaleFactor);
      }

      const canvas: HTMLCanvasElement = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const ctx: CanvasRenderingContext2D | null = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas 2D context tidak tersedia.'));
        return;
      }

      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      const webpDataUrl: string = canvas.toDataURL('image/webp', quality);
      const compressedSizeKB: number = calculateDataUrlSizeKB(webpDataUrl);

      resolve({
        webpDataUrl,
        originalSizeKB: knownOriginalKB,
        compressedSizeKB,
      });
    };

    img.src = imageUrl;
  });
}
