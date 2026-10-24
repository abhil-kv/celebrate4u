// apps/server/web/lib/upload/useAssetUpload.ts

'use client';

import { useCallback } from 'react';
import { prepareImage, UploadError } from './prepare';
import { uploadAsset, type AssetDto } from './uploadAsset';
import { useUploadStore } from './uploadStore';

export function useAssetUpload(draftId: string) {
  const upload = useCallback(
    async (
      file: File,
      opts?: { elementId?: string; kind?: 'image' | 'audio' },
    ): Promise<AssetDto | null> => {
      const { add, patch, remove } = useUploadStore.getState();
      const id = crypto.randomUUID();
      const controller = new AbortController();
      const preview = opts?.kind === 'audio' ? '' : URL.createObjectURL(file); // instant local preview

      add(
        {
          id,
          name: file.name,
          previewUrl: preview,
          progress: 0,
          status: 'preparing',
          controller,
        },
        opts?.elementId,
      );

      try {
        const prepared = opts?.kind === 'audio' ? file : await prepareImage(file);
        const asset = await uploadAsset({
          file: prepared,
          draftId,
          kind: opts?.kind,
          signal: controller.signal,
          onProgress: (p) => patch(id, { progress: p, status: 'uploading' }),
          onPhase: (ph) => patch(id, { status: ph }),
        });
        patch(id, { status: 'done', progress: 100 });
        return asset;
      } catch (err: unknown) {
        const e = err as { name?: string; message?: string };
        if (e?.name !== 'AbortError') {
          const msg =
            e instanceof UploadError ? e.message : (e?.message ?? 'Upload failed');
          patch(id, { status: 'error', error: msg });
        }
        remove(id);
        throw err;
      }
    },
    [draftId],
  );

  const finish = useCallback((uploadId: string) => {
    useUploadStore.getState().remove(uploadId);
  }, []);

  return { upload, finish };
}
