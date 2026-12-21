// apps/server/src/services/email/templates/layout.ts

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ESCAPES[c] as string);
}

/** Shared call-to-action email body. `url` and `brand` are escaped here. */
export function actionEmail(opts: {
  brand: string;
  heading: string;
  intro: string;
  buttonLabel: string;
  url: string;
  expiryMinutes: number;
  ignoreNote: string;
}): string {
  const url = escapeHtml(opts.url);
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 32px;">
      <h1>${escapeHtml(opts.heading)}</h1>
      <p>${escapeHtml(opts.intro)}</p>
      <a href="${url}" style="display: inline-block; padding: 12px 24px; background: #7e22ce; color: #fff; text-decoration: none; border-radius: 6px;">
        ${escapeHtml(opts.buttonLabel)}
      </a>
      <p>If the button does not work, copy this link into your browser:<br />${url}</p>
      <p>This link expires in ${opts.expiryMinutes} minutes and can be used once.</p>
      <p>${escapeHtml(opts.ignoreNote)}</p>
      <p>Regards,<br />Team ${escapeHtml(opts.brand)}</p>
    </div>
  `;
}
