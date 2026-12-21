// apps/server/src/services/email/templates/verification.template.ts

import { actionEmail } from './layout.js';

export function verificationTemplate(
  verificationUrl: string,
  brand: string,
  expiryMinutes: number,
): string {
  return actionEmail({
    brand,
    heading: `Welcome to ${brand}!`,
    intro: 'Please verify your email address to continue creating your account.',
    buttonLabel: 'Verify email address',
    url: verificationUrl,
    expiryMinutes,
    ignoreNote:
      'If you did not request this registration, you can safely ignore this email.',
  });
}
