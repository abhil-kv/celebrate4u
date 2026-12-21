import type { Metadata } from 'next';
import { VerifyEmail } from './VerifyEmail';

export const metadata: Metadata = { title: 'Verify email' };

export default function VerifyPage() {
  return <VerifyEmail />;
}
