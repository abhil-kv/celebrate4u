'use client';

/**
 * SnapGuides — renders horizontal / vertical guide lines over a section during drag/resize.
 *
 * Each guide is a thin purple line positioned as a percentage of the section box.
 * The component is absolutely positioned, pointer-events: none.
 */

export interface SnapLine {
  /** 'h' = horizontal line (constant y), 'v' = vertical line (constant x). */
  axis: 'h' | 'v';
  /** Position as a fraction 0..1 of the section box dimension. */
  position: number;
}

export function SnapGuides({ guides }: { guides: SnapLine[] }) {
  if (guides.length === 0) return null;
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    >
      {guides.map((g, i) =>
        g.axis === 'h' ? (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: `${g.position * 100}%`,
              height: 1,
              background: '#7c3aed',
              opacity: 0.8,
            }}
          />
        ) : (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${g.position * 100}%`,
              width: 1,
              background: '#7c3aed',
              opacity: 0.8,
            }}
          />
        ),
      )}
    </div>
  );
}
