import { createContext } from 'react';
import type { InvitationElement } from '@lets-celebrate/shared';
import type { PhotoFrameSpec } from './elements/PhotoFrame';

/** Gives ImageElement the frame (if any) the current template draws around a photo. */
export const PhotoFrameContext = createContext<
  ((element: InvitationElement) => PhotoFrameSpec | null) | null
>(null);
