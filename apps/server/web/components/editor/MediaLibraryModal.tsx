// apps/server/web/components/editor/MediaLibraryModal.tsx

'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { AssetDto } from '@/lib/upload/uploadAsset';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

interface MediaLibraryModalProps {
  draftId: string;
  isOpen: boolean;
  onClose: () => void;
  onSelect: (asset: AssetDto) => void;
}

export function MediaLibraryModal({
  draftId,
  isOpen,
  onClose,
  onSelect,
}: MediaLibraryModalProps) {
  const [assets, setAssets] = useState<AssetDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { toast } = useToast();

  const loadAssets = async () => {
    try {
      setLoading(true);
      const res = await api.get<AssetDto[]>(`/api/uploads?draftId=${draftId}`);
      setAssets(res || []);
    } catch {
      toast('Failed to load media library', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadAssets();
    }
  }, [isOpen, draftId]);

  const handleDelete = async (e: React.MouseEvent, assetId: string) => {
    e.stopPropagation();
    if (!window.confirm('Delete this image permanently from storage?')) return;

    try {
      setDeletingId(assetId);
      await api.delete(`/api/uploads/${assetId}`);
      setAssets((prev) => prev.filter((a) => a.assetId !== assetId));
      toast('Image deleted from library', 'success');
    } catch (err: unknown) {
      const msg = (err as Error)?.message || 'Failed to delete image';
      toast(msg, 'error');
    } finally {
      setDeletingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-library-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    >
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div>
            <h2
              id="media-library-title"
              className="text-base font-semibold text-gray-900 dark:text-gray-100"
            >
              Media Library
            </h2>
            <p className="text-xs text-gray-500">
              Reuse previously uploaded photos for this invitation
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            aria-label="Close dialog"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {[...Array(10)].map((_, i) => (
                <div
                  key={i}
                  className="aspect-square animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800"
                />
              ))}
            </div>
          ) : assets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-sm text-gray-500">
                No uploaded images found for this draft yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {assets.map((asset) => (
                <div
                  key={asset.assetId}
                  onClick={() => {
                    onSelect(asset);
                    onClose();
                  }}
                  className="group relative aspect-square cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-gray-100 transition hover:border-purple-600 hover:shadow-md dark:border-gray-800 dark:bg-gray-800"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset.thumbUrl || asset.url}
                    alt={asset.originalName || 'Asset thumbnail'}
                    className="h-full w-full object-cover transition duration-150 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                  <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between opacity-0 transition group-hover:opacity-100">
                    <span className="truncate text-[11px] text-white font-medium">
                      {asset.width && asset.height
                        ? `${asset.width}×${asset.height}`
                        : ''}
                    </span>
                    <button
                      type="button"
                      disabled={deletingId === asset.assetId}
                      onClick={(e) => handleDelete(e, asset.assetId)}
                      className="rounded bg-red-600 p-1 text-white hover:bg-red-700 disabled:opacity-50"
                      title="Delete permanently"
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-gray-200 px-6 py-4 dark:border-gray-800">
          <Button variant="secondary" className="px-4 py-1.5 text-xs" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
