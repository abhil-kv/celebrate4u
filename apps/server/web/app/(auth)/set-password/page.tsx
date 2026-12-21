import type { Metadata } from 'next';
import { SetPasswordForm } from './SetPasswordForm';

export const metadata: Metadata = { title: 'Create password' };

export default function SetPasswordPage() {
  return <SetPasswordForm />;
}
