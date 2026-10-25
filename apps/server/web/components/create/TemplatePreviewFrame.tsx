'use client';

import { useEffect, useRef, useState } from 'react';
import type { InvitationMetadata } from '@lets-celebrate/shared';
import { TemplateRenderer } from '@/components/template';

const BASE_WIDTH = { desktop: 1200, tablet: 768, mobile: 390 } as const;

export interface TemplatePreviewFrameProps {
  metadata: InvitationMetadata;
  device: 'desktop' | 'tablet' | 'mobile';
  /** Accessible name, e.g. "Royal Mandap preview". */
  label: string;
  /** Visible height of the frame (px, or any CSS length); the invitation scrolls inside it. */
  height?: number | string;
}

/**
 * Live preview: renders the real TemplateRenderer at its true device width and scales it down to
 * fit the frame. The frame scrolls, but the content is inert so the preview is never interactive.
 */
export function TemplatePreviewFrame({
  metadata,
  device,
  label,
  height = 520,
}: TemplatePreviewFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [frameWidth, setFrameWidth] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);

  useEffect(() => {
    const frame = frameRef.current;
    const content = contentRef.current;
    if (!frame || !content) return;
    const update = () => {
      setFrameWidth(frame.clientWidth);
      setContentHeight(content.offsetHeight);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    observer.observe(content);
    return () => observer.disconnect();
  }, [device]);

  const baseWidth = BASE_WIDTH[device];
  const scale = frameWidth > 0 ? frameWidth / baseWidth : 0;

  return (
    <div
      ref={frameRef}
      role="img"
      aria-label={label}
      className="relative w-full overflow-y-auto overflow-x-hidden bg-gray-100 transition-colors dark:bg-gray-950"
      style={{ height }}
    >
      {/* Sizer: reserves the scaled height so the frame scrolls through the whole invitation. */}
      <div style={{ height: contentHeight * scale, position: 'relative' }}>
        <div
          ref={contentRef}
          inert
          style={{
            width: baseWidth,
            position: 'absolute',
            top: 0,
            left: 0,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            visibility: scale > 0 ? 'visible' : 'hidden',
          }}
        >
          <TemplateRenderer metadata={metadata} mode="view" device={device} />
        </div>
      </div>
    </div>
  );
}
