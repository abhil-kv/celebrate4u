import type { Metadata } from 'next';
import { EmailSent } from './EmailSent';

export const metadata: Metadata = { title: 'Check your inbox' };

export default function RegistrationEmailSentPage() {
  return <EmailSent />;
}
