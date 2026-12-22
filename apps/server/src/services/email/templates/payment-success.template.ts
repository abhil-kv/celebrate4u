// apps/server/src/services/email/templates/payment-success.template.ts

import { escapeHtml } from './layout.js';

export interface PaymentSuccessEmail {
  htmlContent: string;
  textContent: string;
}

/**
 * Languages the public invitation page can render (`?lang=`). Keep in sync with
 * SUPPORTED_LANGUAGES in apps/server/web/lib/i18n/types.ts. Names are shown in their own script.
 */
const INVITE_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'de', name: 'Deutsch' },
  { code: 'es', name: 'Español' },
  { code: 'it', name: 'Italiano' },
  { code: 'ar', name: 'العربية' },
] as const;

/** `base` + `?lang=<code>&theme=<theme>`. Falls back to the bare URL if `base` is not absolute. */
function inviteVariantUrl(base: string, lang: string, theme: 'light' | 'dark'): string {
  try {
    const u = new URL(base);
    u.searchParams.set('lang', lang);
    u.searchParams.set('theme', theme);
    return u.toString();
  } catch {
    return base;
  }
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

  const variants = INVITE_LANGUAGES.map((l) => ({
    name: l.name,
    light: inviteVariantUrl(opts.url, l.code, 'light'),
    dark: inviteVariantUrl(opts.url, l.code, 'dark'),
  }));

  const variantRowsHtml = variants
    .map(
      (v) =>
        `<li style="margin: 4px 0;"><strong>${escapeHtml(v.name)}</strong> — ` +
        `<a href="${escapeHtml(v.light)}" style="color: #7e22ce;">Light</a> · ` +
        `<a href="${escapeHtml(v.dark)}" style="color: #7e22ce;">Dark</a></li>`,
    )
    .join('');

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 32px; color: #1f2937; line-height: 1.6;">
      <h1 style="margin: 0 0 16px; font-size: 24px;">🎉 Thank you for choosing ${brand}!</h1>
      <p>We're delighted to be a part of your special occasion. ❤️</p>
      <p>Your payment was successful, and your custom-made website for <strong>${eventName}</strong> is now ready to share!</p>
      <p>🌐 <strong>Your Website:</strong> <a href="${url}" style="color: #7e22ce;">${url}</a></p>
      <p style="margin-bottom: 4px;"><strong>Invite links by language and theme</strong> — share the one your guests will read most easily:</p>
      <ul style="margin: 0 0 16px; padding-left: 20px;">${variantRowsHtml}</ul>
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
    'Invite links by language and theme:',
    ...variants.map((v) => `- ${v.name}: ${v.light} (light) | ${v.dark} (dark)`),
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
