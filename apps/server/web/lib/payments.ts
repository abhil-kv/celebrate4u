// apps/server/web/lib/payments.ts
// Client-side payment integration: script loader, API client, and React Query hooks.

import { useMutation, useQuery } from '@tanstack/react-query';
import type {
  CheckoutOrderInput,
  CheckoutOrderResponse,
  PaymentStatusResponse,
  VerifyPaymentInput,
  VerifyPaymentResponse,
} from '@lets-celebrate/shared';
import { api } from './api';

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay?: any;
  }
}

/**
 * Loads the Razorpay Checkout JavaScript SDK asynchronously if not already present.
 */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.Razorpay) return resolve(true);

    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(true));
      existingScript.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const paymentsApi = {
  checkout: (data: CheckoutOrderInput) =>
    api.post<CheckoutOrderResponse>('/api/payments/checkout', data),
  verify: (data: VerifyPaymentInput) =>
    api.post<VerifyPaymentResponse>('/api/payments/verify', data),
  status: (draftId: string) =>
    api.get<PaymentStatusResponse>(`/api/payments/status/${encodeURIComponent(draftId)}`),
};

export function usePaymentStatus(draftId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ['payment-status', draftId],
    queryFn: () => (draftId ? paymentsApi.status(draftId) : null),
    enabled: Boolean(draftId) && enabled,
    staleTime: 5_000,
  });
}

export function useCheckoutOrder() {
  return useMutation({
    mutationFn: (data: CheckoutOrderInput) => paymentsApi.checkout(data),
  });
}

export function useVerifyPayment() {
  return useMutation({
    mutationFn: (data: VerifyPaymentInput) => paymentsApi.verify(data),
  });
}
