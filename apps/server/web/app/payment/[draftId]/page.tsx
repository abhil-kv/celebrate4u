'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { RequireUser } from '@/components/RequireUser';
import { TemplatePreviewFrame } from '@/components/create/TemplatePreviewFrame';
import { useInvitationLiveToast } from '@/components/publish/useInvitationLiveToast';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { ApiError } from '@/lib/api';
import { useMe } from '@/lib/auth';
import { useDraft } from '@/lib/create';
import { useTranslation } from '@/lib/i18n';
import {
  loadRazorpayScript,
  useCheckoutOrder,
  usePaymentStatus,
  useVerifyPayment,
} from '@/lib/payments';

const linkButton =
  'inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600';
const secondaryLink = `${linkButton} border border-gray-300 bg-white text-gray-800 hover:border-purple-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100`;

export default function PaymentPage({
  params,
}: {
  params: Promise<{ draftId: string }>;
}) {
  const { draftId } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const showInvitationLive = useInvitationLiveToast();
  const { data: user } = useMe();
  const {
    data: draftData,
    isLoading: isDraftLoading,
    error: draftError,
  } = useDraft(draftId);
  const { data: paymentStatus, isLoading: isStatusLoading } = usePaymentStatus(draftId);
  const { t } = useTranslation();

  const checkoutMutation = useCheckoutOrder();
  const verifyMutation = useVerifyPayment();

  const [paymentState, setPaymentState] = useState<
    'idle' | 'opening' | 'verifying' | 'success' | 'failed'
  >('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const draft = draftData?.draft;
  const metadata = draft?.metadata;
  const isAlreadyPaid = Boolean(draft?.isPaid || paymentStatus?.isPaid);

  // If already paid (from an earlier visit), automatically navigate to submit page. Skipped
  // right after paying here: handlePaid() decides where to go in that case.
  useEffect(() => {
    if (isAlreadyPaid && paymentState === 'idle') {
      router.replace(`/submit/${encodeURIComponent(draftId)}`);
    }
  }, [isAlreadyPaid, paymentState, draftId, router]);

  // Payment verified: refresh cached state, then show the live link + QR and leave. If the
  // invitation could not be published yet (it still needs fixes), the submit page takes over.
  const handlePaid = async (verification: { url?: string }) => {
    setPaymentState('success');
    await queryClient.invalidateQueries({ queryKey: ['draft', draftId] });
    await queryClient.invalidateQueries({ queryKey: ['payment-status', draftId] });
    if (verification.url) {
      showInvitationLive(verification.url);
      router.push('/dashboard');
    } else {
      toast('Payment successful! Opening share link...', 'success');
      router.push(`/submit/${encodeURIComponent(draftId)}`);
    }
  };

  const handlePay = async () => {
    setPaymentState('opening');
    setErrorMessage(null);

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error(
          'Failed to load Razorpay payment gateway. Please check your internet connection.',
        );
      }

      const checkoutData = await checkoutMutation.mutateAsync({ draftId });

      if (checkoutData.alreadyPaid) {
        setPaymentState('success');
        toast('Draft is already paid. Proceeding to submit...', 'info');
        router.push(`/submit/${encodeURIComponent(draftId)}`);
        return;
      }

      // If server generated a mock order (dev mode without real Razorpay keys), simulate payment directly
      if (checkoutData.orderId.startsWith('order_mock_')) {
        setPaymentState('verifying');
        const verification = await verifyMutation.mutateAsync({
          razorpay_order_id: checkoutData.orderId,
          razorpay_payment_id: `pay_mock_${Date.now()}`,
          razorpay_signature: 'mock_signature',
          draftId,
        });

        if (verification.success && verification.status === 'paid') {
          await handlePaid(verification);
          return;
        }
      }

      if (!window.Razorpay) {
        throw new Error('Razorpay SDK not available');
      }

      const prefillName = checkoutData.prefill?.name || user?.name;
      const prefillEmail = checkoutData.prefill?.email || user?.email;

      const options = {
        key: checkoutData.keyId,
        amount: checkoutData.amount,
        currency: checkoutData.currency,
        name: checkoutData.name || "Let's Celebrate",
        description: checkoutData.description || 'Digital Invitation Template',
        order_id: checkoutData.orderId,
        prefill: {
          ...(prefillName ? { name: prefillName } : {}),
          ...(prefillEmail ? { email: prefillEmail } : {}),
        },
        theme: {
          color: '#9333ea',
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setPaymentState('verifying');
          try {
            const verification = await verifyMutation.mutateAsync({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              draftId,
            });

            if (verification.success && verification.status === 'paid') {
              await handlePaid(verification);
            } else {
              throw new Error('Payment verification could not be completed');
            }
          } catch (err: unknown) {
            const msg =
              err instanceof Error ? err.message : 'Payment verification failed';
            setErrorMessage(msg);
            setPaymentState('failed');
            toast('Payment verification failed. Redirecting to dashboard...', 'error');
            setTimeout(() => {
              router.push('/dashboard');
            }, 1800);
          }
        },
        modal: {
          ondismiss: () => {
            setPaymentState('idle');
          },
        },
      };

      const rzp = new window.Razorpay(options);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rzp.on('payment.failed', (resp: any) => {
        const failureReason =
          resp?.error?.description || resp?.error?.reason || 'Payment failed';
        setErrorMessage(failureReason);
        setPaymentState('failed');
        toast(`Payment failed: ${failureReason}. Redirecting to dashboard...`, 'error');
        setTimeout(() => {
          router.push('/dashboard');
        }, 2000);
      });

      rzp.open();
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Payment initialization failed';
      setErrorMessage(msg);
      setPaymentState('failed');
      toast(`Payment error: ${msg}. Redirecting to dashboard...`, 'error');
      setTimeout(() => {
        router.push('/dashboard');
      }, 2000);
    }
  };

  const title = metadata?.meta?.title || draft?.templateId || 'Digital Invitation';
  const displayPrice = '₹499';

  return (
    <RequireUser>
      <main className="mx-auto max-w-4xl px-4 py-8">
        {isDraftLoading || isStatusLoading ? (
          <div role="status" className="space-y-4">
            <span className="sr-only">Loading payment details...</span>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-96 w-full" />
          </div>
        ) : draftError || !draft || !metadata ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300"
          >
            {draftError instanceof ApiError && draftError.status === 404
              ? 'Draft not found.'
              : 'Could not load draft information.'}
            <div className="mt-4">
              <Link href="/dashboard" className="underline font-medium">
                Return to Dashboard
              </Link>
            </div>
          </div>
        ) : isAlreadyPaid ? (
          <div className="rounded-2xl border border-green-200 bg-green-50 p-8 text-center dark:border-green-900/50 dark:bg-green-950/50">
            <h2 className="text-xl font-bold text-green-900 dark:text-green-100">
              Payment Confirmed!
            </h2>
            <p className="mt-2 text-sm text-green-800 dark:text-green-200">
              This invitation is already paid for. Redirecting you to the submission
              checklist...
            </p>
            <div className="mt-6">
              <Button
                onClick={() => router.push(`/submit/${encodeURIComponent(draftId)}`)}
              >
                Proceed to Submit
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Link
                href={`/editor/${encodeURIComponent(draftId)}`}
                className={secondaryLink}
              >
                <span aria-hidden="true">← </span>
                Back to Editor
              </Link>
              <Link
                href="/dashboard"
                className="text-sm text-gray-500 hover:underline dark:text-gray-400"
              >
                Cancel & return to Dashboard
              </Link>
            </div>

            <div className="mt-6 text-center">
              <span className="inline-flex items-center rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800 dark:bg-purple-950/60 dark:text-purple-300">
                Step 2 of 3: Payment
              </span>
              <h1 className="mt-3 text-3xl font-extrabold text-gray-900 dark:text-white">
                Complete Payment to Publish
              </h1>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 max-w-lg mx-auto">
                Unlock your interactive invitation website with full features, custom
                music, RSVP tracking, and lifetime sharing link.
              </p>
            </div>

            {paymentState === 'failed' && (
              <div
                role="alert"
                className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
              >
                <p className="font-semibold">Payment failed or cancelled</p>
                <p className="mt-1">
                  {errorMessage || 'Your payment could not be processed.'}
                </p>
                <p className="mt-2 text-xs text-red-700 dark:text-red-300">
                  Redirecting to dashboard...
                </p>
                <div className="mt-3">
                  <Button
                    variant="secondary"
                    className="text-xs"
                    onClick={() => router.push('/dashboard')}
                  >
                    Go to Dashboard Now
                  </Button>
                </div>
              </div>
            )}

            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
              {/* Left Column: Template preview card */}
              <div className="md:col-span-5 flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="bg-gray-100 dark:bg-gray-800 p-2">
                  <TemplatePreviewFrame
                    metadata={metadata}
                    device="mobile"
                    height={280}
                    label={`${title} preview`}
                  />
                </div>
                <div className="p-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                    {t.events[draft.eventType]?.label ?? draft.eventType}
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                    {title}
                  </h3>
                </div>
              </div>

              {/* Right Column: Pricing & Features */}
              <div className="md:col-span-7 flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div>
                  <div className="flex items-baseline justify-between border-b border-gray-200 pb-4 dark:border-gray-800">
                    <div>
                      <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                        Standard Invitation Package
                      </h2>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        One-time payment • Lifetime hosting
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-extrabold text-purple-600 dark:text-purple-400">
                        {displayPrice}
                      </span>
                      <span className="block text-xs text-gray-500 dark:text-gray-400">
                        INR (Inclusive of all taxes)
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-5 text-sm font-semibold text-gray-900 dark:text-white">
                    Everything included in this template:
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-sm text-gray-600 dark:text-gray-300">
                    <li className="flex items-center gap-2">
                      <svg
                        className="h-4 w-4 text-green-500 shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>Stunning interactive animations & personalized theme</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <svg
                        className="h-4 w-4 text-green-500 shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>Custom music player & photo galleries</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <svg
                        className="h-4 w-4 text-green-500 shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>Guest RSVP tracking, Map locations & Calendar add</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <svg
                        className="h-4 w-4 text-green-500 shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>Permanent shareable link + WhatsApp invite + QR code</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <svg
                        className="h-4 w-4 text-green-500 shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>Unlimited future edits keeping the exact same link</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-8 pt-4 border-t border-gray-200 dark:border-gray-800">
                  <div className="flex flex-col gap-3">
                    <Button
                      onClick={() => void handlePay()}
                      loading={paymentState === 'opening' || paymentState === 'verifying'}
                      disabled={
                        paymentState === 'verifying' || paymentState === 'success'
                      }
                      className="w-full py-3.5 text-base shadow-lg shadow-purple-500/25"
                    >
                      {paymentState === 'opening'
                        ? 'Opening Checkout...'
                        : paymentState === 'verifying'
                          ? 'Verifying Payment...'
                          : paymentState === 'success'
                            ? 'Payment Completed!'
                            : `Pay ${displayPrice} with Razorpay`}
                    </Button>

                    <p className="flex items-center justify-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                      <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                      <span>
                        Secured 256-bit encrypted payment via Razorpay (Cards, UPI,
                        Netbanking)
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </RequireUser>
  );
}
