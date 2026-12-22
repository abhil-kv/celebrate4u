// apps/server/src/services/email/templates/payment-success.template.ts

import { escapeHtml } from './layout.js';

export interface PaymentSuccessEmail {
  htmlContent: string;
  textContent: string;
}

/** "Payment received, your website is live" email. All interpolated values are escaped. */
export function paymentSuccessTemplate(opts: {
  brand: string;
  eventName: string;
  url: string;
}): PaymentSuccessEmail {
  const brand = escapeHtml(opts.brand);
  const eventName = escapeHtml(opts.eventName);
  const url = escapeHtml(opts.url);

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 32px; color: #1f2937; line-height: 1.6;">
      <h1 style="margin: 0 0 16px; font-size: 24px;">🎉 Thank you for choosing ${brand}!</h1>
      <p>We're delighted to be a part of your special occasion. ❤️</p>
      <p>Your payment was successful, and your custom-made website for <strong>${eventName}</strong> is now ready to share!</p>
      <p>🌐 <strong>Your Website:</strong> <a href="${url}" style="color: #7e22ce;">${url}</a></p>
      <p>Feel free to visit your website anytime to make edits or updates whenever you wish.</p>
      <p>Wishing you a wonderful celebration! ✨</p>
      <p><strong>With love,</strong><br /><strong>Team ${brand}</strong> 💕</p>
    </div>
  `;

  const textContent = [
    `🎉 Thank you for choosing ${opts.brand}!`,
    '',
    "We're delighted to be a part of your special occasion. ❤️",
    '',
    `Your payment was successful, and your custom-made website for ${opts.eventName} is now ready to share!`,
    '',
    `🌐 Your Website: ${opts.url}`,
    '',
    'Feel free to visit your website anytime to make edits or updates whenever you wish.',
    '',
    'Wishing you a wonderful celebration! ✨',
    '',
    'With love,',
    `Team ${opts.brand} 💕`,
  ].join('\n');

  return { htmlContent, textContent };
}
