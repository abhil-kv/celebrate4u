// apps/server/src/services/email/templates/password-reset.template.ts

import { actionEmail } from './layout.js';

export function passwordResetTemplate(
  resetUrl: string,
  brand: string,
  expiryMinutes: number,
): string {
  return actionEmail({
    brand,
    heading: 'Reset your password',
    intro: `We received a request to reset the password for your ${brand} account.`,
    buttonLabel: 'Choose a new password',
    url: resetUrl,
    expiryMinutes,
    ignoreNote: 'If you did not request this, you can safely ignore this email.',
  });
}
