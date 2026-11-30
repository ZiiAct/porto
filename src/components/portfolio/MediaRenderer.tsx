/**
 * src/components/portfolio/MediaRenderer.tsx
 * ============================================================================
 * Komponen Reusable #1: MediaRenderer
 *
 * Menerapkan Conditional Rendering & Parser URL Otomatis untuk:
 * - youtube : Mengubah watch?v=ID&t=56s -> https://www.youtube.com/embed/ID
 *             (Jika isPreview=true, otomatis autoplay=1&mute=1 tanpa suara)
 * - drive   : Mengubah file/d/ID/view... -> https://drive.google.com/file/d/ID/preview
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
  /** Jika true, video diputar otomatis tanpa suara (muted preview) */
  isPreview?: boolean;
}

/**
 * Mengubah URL YouTube (watch?v=ID&t=56s atau youtu.be/ID) menjadi URL Embed.
 * Mendukung mode preview autoplay tanpa suara (autoplay=1&mute=1).
 */
export function parseYouTubeEmbedUrl(
  rawUrl: string,
  isPreview: boolean = false
): string {
  try {
    const trimmed: string = rawUrl.trim();
    const url = new URL(trimmed);
    let videoId: string | null = url.searchParams.get('v');

    if (!videoId && url.hostname.includes('youtu.be')) {
      videoId = url.pathname.replace('/', '');
    }

    if (!videoId && trimmed.includes('youtube.com/embed/')) {
      const parts = url.pathname.split('/embed/');
      videoId = parts[1] || null;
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

    const params = new URLSearchParams();
    if (startSeconds > 0) {
      params.set('start', String(startSeconds));
    }

    if (isPreview) {
      params.set('autoplay', '1');
      params.set('mute', '1');
      params.set('controls', '0');
      params.set('loop', '1');
      params.set('playlist', videoId);
      params.set('playsinline', '1');
      params.set('modestbranding', '1');
      params.set('rel', '0');
    } else {
      params.set('autoplay', '1');
      params.set('rel', '0');
    }

    const queryString = params.toString();
    return queryString
      ? `https://www.youtube.com/embed/${videoId}?${queryString}`
      : `https://www.youtube.com/embed/${videoId}`;
  } catch {
    return rawUrl;
  }
}

/**
 * Memeriksa apakah URL Google Drive adalah folder atau file, lalu mengembalikan URL preview.
 */
export function parseGoogleDriveUrl(
  rawUrl: string,
  isPreview: boolean = false
): {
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
    const basePreview = `https://drive.google.com/file/d/${fileIdMatch[1]}/preview`;
    return {
      isFolder: false,
      embedUrl: isPreview ? `${basePreview}?autoplay=1&mute=1` : basePreview,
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
  isPreview = false,
}: MediaRendererProps) {
  const [webpSrc, setWebpSrc] = useState<string>(src);

  useEffect(() => {
    let isMounted = true;

    if (type === 'webp') {
      if (src.startsWith('data:image/webp')) {
        setWebpSrc(src);
      } else {
        compressAssetUrlToWebP(src, knownOriginalKB, 0.82, 1200)
          .then((res) => {
            if (!isMounted) return;
            setWebpSrc(res.webpDataUrl);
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
    const embedUrl: string = parseYouTubeEmbedUrl(src, isPreview);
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
    const driveInfo = parseGoogleDriveUrl(src, isPreview);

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
    </div>
  );
}
