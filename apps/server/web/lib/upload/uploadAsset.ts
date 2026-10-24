// apps/server/web/lib/upload/uploadAsset.ts

import { api } from '@/lib/api';

export interface AssetDto {
  assetId: string;
  kind: 'image' | 'audio';
  status: string;
  key?: string;
  url: string;
  thumbUrl?: string;
  width?: number;
  height?: number;
  orientation?: 'landscape' | 'portrait' | 'square';
  dominantColor?: string;
  bytes: number;
  mime?: string;
  originalName?: string;
  createdAt?: string;
}

interface PresignResponse {
  assetId: string;
  uploadUrl: string;
  method: string;
  headers: Record<string, string>;
  expiresIn: number;
}

function putWithProgress(
  url: string,
  file: Blob,
  headers: Record<string, string>,
  onProgress?: (pct: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error(`Storage upload failed with status ${xhr.status}`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during storage upload'));
    xhr.onabort = () => reject(new DOMException('Upload aborted', 'AbortError'));

    if (signal) {
      if (signal.aborted) {
        xhr.abort();
      } else {
        signal.addEventListener('abort', () => xhr.abort(), { once: true });
      }
    }

    xhr.send(file);
  });
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let attempt = 0;
  for (;;) {
    try {
      return await fn();
    } catch (err: unknown) {
      const e = err as { name?: string; status?: number };
      if (
        e?.name === 'AbortError' ||
        (e?.status && e.status >= 400 && e.status < 500) ||
        attempt >= retries
      ) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 800 * Math.pow(2, attempt++)));
    }
  }
}

export async function uploadAsset(opts: {
  file: File;
  draftId: string;
  kind?: 'image' | 'audio';
  onProgress?: (pct: number) => void;
  onPhase?: (p: 'uploading' | 'processing') => void;
  signal?: AbortSignal;
}): Promise<AssetDto> {
  const { file, draftId, kind = 'image', onProgress, onPhase, signal } = opts;

  // presign + PUT retried together: a fresh signed URL each attempt avoids expiry
  const assetId = await withRetry(async () => {
    onPhase?.('uploading');
    const presign = await api.post<PresignResponse>(
      '/api/uploads/presign',
      {
        fileName: file.name,
        mimeType: file.type,
        size: file.size,
        draftId,
        kind,
      },
      { signal },
    );

    await putWithProgress(presign.uploadUrl, file, presign.headers, onProgress, signal);
    return presign.assetId;
  });

  onPhase?.('processing');
  return withRetry(() =>
    api.post<AssetDto>('/api/uploads/confirm', { assetId }, { signal }),
  );
}
