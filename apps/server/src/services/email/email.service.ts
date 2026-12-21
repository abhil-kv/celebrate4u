// apps/server/src/services/email/email.service.ts
// Brevo transactional email over its REST API. Independent of any authentication logic.
// Never logs the API key, recipient address or message content.

import { env } from '../../lib/env.js';

const REQUEST_TIMEOUT_MS = 10_000;

export interface EmailOptions {
  to: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
}

/** Thrown when Brevo rejects the request or cannot be reached. */
export class EmailDeliveryError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly providerCode?: string,
  ) {
    super(message);
    this.name = 'EmailDeliveryError';
  }
}

export async function sendEmail(options: EmailOptions): Promise<void> {
  let response: Response;
  try {
    response = await fetch(`${env.BREVO_API_URL.replace(/\/+$/, '')}/smtp/email`, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: { name: env.BREVO_SENDER_NAME, email: env.BREVO_SENDER_EMAIL },
        to: [{ email: options.to }],
        subject: options.subject,
        htmlContent: options.htmlContent,
        ...(options.textContent ? { textContent: options.textContent } : {}),
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new EmailDeliveryError('Email provider unreachable');
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { code?: unknown };
    throw new EmailDeliveryError(
      'Email provider rejected the request',
      response.status,
      typeof body.code === 'string' ? body.code : undefined,
    );
  }
}
