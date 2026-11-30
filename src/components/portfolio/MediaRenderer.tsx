/**
 * src/components/portfolio/MediaRenderer.tsx
 * ============================================================================
 * Komponen Reusable #1: MediaRenderer
 *
 * Menerapkan Conditional Rendering & Parser URL Otomatis untuk:
 * - youtube : Mengubah watch?v=ID&t=56s -> https://www.youtube.com/embed/ID?start=56
 * - drive   : Mengubah file/d/ID/view... -> https://drive.google.com/file/d/ID/preview
 *             (atau menampilkan tombol buka folder jika link berupa /folders/...)
 * - webp    : Menampilkan gambar <img> dengan loading="lazy" dan dukungan
 *             konversi otomatis ke format WebP via HTML5 <canvas>.
 * ============================================================================
 */

import { useEffect, useState } from 'react';
import { MediaType } from '../../types/portfolio';
import { compressAssetUrlToWebP } from '../../utils/webpCompressor';

export interface MediaRendererProps {
  type: MediaType;
  src: string;
  title: string;
  className?: string;
  knownOriginalKB?: number;
}

/**
 * Mengubah URL YouTube (watch?v=ID&t=56s atau youtu.be/ID) menjadi URL Embed.
 */
export function parseYouTubeEmbedUrl(rawUrl: string): string {
  try {
    const trimmed: string = rawUrl.trim();
    if (trimmed.includes('youtube.com/embed/')) {
      return trimmed;
    }

    const url = new URL(trimmed);
    let videoId: string | null = url.searchParams.get('v');

    if (!videoId && url.hostname.includes('youtu.be')) {
      videoId = url.pathname.replace('/', '');
    }

    if (!videoId) {
      return trimmed;
    }

    const timeParam: string | null =
      url.searchParams.get('t') || url.searchParams.get('start');
    let startSeconds: number = 0;

    if (timeParam) {
      const numericMatch = timeParam.match(/(\d+)/);
      if (numericMatch) {
        startSeconds = parseInt(numericMatch[1], 10);
      }
    }

    return startSeconds > 0
      ? `https://www.youtube.com/embed/${videoId}?start=${startSeconds}`
      : `https://www.youtube.com/embed/${videoId}`;
  } catch {
    return rawUrl;
  }
}

/**
 * Memeriksa apakah URL Google Drive adalah folder atau file, lalu mengembalikan URL preview.
 */
export function parseGoogleDriveUrl(rawUrl: string): {
  isFolder: boolean;
  embedUrl: string;
  originalUrl: string;
} {
  const trimmed: string = rawUrl.trim();

  if (trimmed.includes('/folders/')) {
    return {
      isFolder: true,
      embedUrl: trimmed,
      originalUrl: trimmed,
    };
  }

  const fileIdMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileIdMatch && fileIdMatch[1]) {
    return {
      isFolder: false,
      embedUrl: `https://drive.google.com/file/d/${fileIdMatch[1]}/preview`,
      originalUrl: trimmed,
    };
  }

  return {
    isFolder: false,
    embedUrl: trimmed,
    originalUrl: trimmed,
  };
}

export default function MediaRenderer({
  type,
  src,
  title,
  className = '',
  knownOriginalKB = 600,
}: MediaRendererProps) {
  const [webpSrc, setWebpSrc] = useState<string>(src);
  const [webpBadge, setWebpBadge] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    if (type === 'webp') {
      if (src.startsWith('data:image/webp')) {
        setWebpSrc(src);
        setWebpBadge('WebP Terkompresi');
      } else {
        // Konversi otomatis aset .png / .jpg ke format .webp di browser via HTML5 Canvas
        compressAssetUrlToWebP(src, knownOriginalKB, 0.8, 1200)
          .then((res) => {
            if (!isMounted) return;
            setWebpSrc(res.webpDataUrl);
            const savedPercent: number = Math.max(
              1,
              Math.round(
                ((res.originalSizeKB - res.compressedSizeKB) /
                  res.originalSizeKB) *
                  100
              )
            );
            setWebpBadge(
              `WebP • ${res.compressedSizeKB} KB (-${savedPercent}%)`
            );
          })
          .catch(() => {
            if (!isMounted) return;
            setWebpSrc(src);
          });
      }
    }

    return () => {
      isMounted = false;
    };
  }, [type, src, knownOriginalKB]);

  /* 1. Conditional Rendering: YOUTUBE */
  if (type === 'youtube') {
    const embedUrl: string = parseYouTubeEmbedUrl(src);
    return (
      <div className={`media-renderer media-renderer--video ${className}`}>
        <div className="media-renderer__ratio">
          <iframe
            src={embedUrl}
            title={title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </div>
    );
  }

  /* 2. Conditional Rendering: GOOGLE DRIVE */
  if (type === 'drive') {
    const driveInfo = parseGoogleDriveUrl(src);

    if (driveInfo.isFolder) {
      return (
        <div className={`media-renderer media-renderer--folder ${className}`}>
          <div className="media-renderer__folder-card">
            <span className="media-renderer__folder-icon">📁</span>
            <p className="media-renderer__folder-title">{title}</p>
            <p className="media-renderer__folder-sub">
              Repositori Folder Google Drive
            </p>
            <a
              href={driveInfo.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="media-renderer__folder-btn"
              onClick={(e) => e.stopPropagation()}
            >
              Buka Folder Google Drive ↗
            </a>
          </div>
        </div>
      );
    }

    return (
      <div className={`media-renderer media-renderer--video ${className}`}>
        <div className="media-renderer__ratio">
          <iframe
            src={driveInfo.embedUrl}
            title={title}
            loading="lazy"
            allow="autoplay; fullscreen"
            allowFullScreen
          />
        </div>
      </div>
    );
  }

  /* 3. Conditional Rendering: WEBP IMAGE */
  return (
    <div className={`media-renderer media-renderer--image ${className}`}>
      <img
        src={webpSrc}
        alt={title}
        loading="lazy"
        className="media-renderer__img"
      />
      {webpBadge && (
        <span className="media-renderer__webp-pill">{webpBadge}</span>
      )}
    </div>
  );
}
