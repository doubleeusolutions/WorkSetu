import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';
import { App } from '@/App';
import { coarsenCoordinates, calculateDistanceKm } from '@/lib/geo';
import { validateIndianPhone, toE164India } from '@/lib/utils';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAuthStore } from '@/stores/useAuthStore';

describe('WorkSetu Critical Workflows', () => {
  it('renders public landing page with hero, categories, and workers', () => {
    const { getByText } = render(
      <I18nextProvider i18n={i18n}>
        <App />
      </I18nextProvider>
    );

    expect(getByText(/Local Work\. Real Opportunities\./i)).toBeInTheDocument();
    expect(getByText(/Popular Categories/i)).toBeInTheDocument();
    expect(getByText(/Your Skills Deserve More Opportunities\./i)).toBeInTheDocument();
  });

  it('validates Indian +91 mobile numbers and coarsens public coordinates', () => {
    expect(validateIndianPhone('9876543210')).toBe(true);
    expect(validateIndianPhone('1234567890')).toBe(false);
    expect(toE164India('9876543210')).toBe('+919876543210');

    const coarsened = coarsenCoordinates({ lat: 10.805678, lng: 76.191745 });
    expect(coarsened).toEqual({ lat: 10.81, lng: 76.19 });

    const dist = calculateDistanceKm(
      { lat: 10.8056, lng: 76.1917 },
      { lat: 10.8618, lng: 76.1837 }
    );
    expect(dist).toBeGreaterThan(5);
    expect(dist).toBeLessThan(8);
  });

  it('prevents double booking on conflicting confirmed dates and locks agreed snapshot', () => {
    const store = useMarketplaceStore.getState();
    const existingBooking = store.bookings[0];

    const conflictingReq = store.sendHiringRequest({
      customerId: 'demo-customer-user-2',
      customerName: 'Razia Begum',
      workerId: existingBooking.workerId,
      workerUserId: existingBooking.workerUserId,
      workerName: existingBooking.workerName,
      title: 'Conflicting Work',
      description: 'Test overlap',
      approxLocation: 'Pattambi',
      offeredWage: 950,
      wageUnit: 'daily',
      workingHours: '08:30 - 17:00',
      startDate: existingBooking.startDate,
      durationText: '1 day',
      workersCount: 1,
      foodProvided: false,
      accommodationProvided: false,
      transportProvided: false,
    });

    const result = useMarketplaceStore.getState().respondHiringRequest(conflictingReq.id, 'accept');
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/Conflicting confirmed booking/i);
  });

  it('requires two-party acknowledgment before marking payment confirmed', () => {
    const store = useMarketplaceStore.getState();
    const pendingPay = store.payments.find((p) => p.status === 'pending')!;

    store.recordPayment(pendingPay.id, 'payer', pendingPay.agreedAmount, 'upi', 'Ref 123');
    let updated = useMarketplaceStore.getState().payments.find((p) => p.id === pendingPay.id)!;
    expect(updated.status).toBe('payment_reported');

    useMarketplaceStore.getState().recordPayment(pendingPay.id, 'payee', pendingPay.agreedAmount, 'upi');
    updated = useMarketplaceStore.getState().payments.find((p) => p.id === pendingPay.id)!;
    expect(updated.status).toBe('payment_confirmed');
  });

  it('enforces completed-booking reviews and prevents self-reviews', () => {
    const store = useMarketplaceStore.getState();
    const confirmedBooking = store.bookings.find((b) => b.status === 'confirmed')!;

    const uncompletedAttempt = store.submitReview({
      bookingId: confirmedBooking.id,
      reviewerId: confirmedBooking.customerId,
      reviewerName: confirmedBooking.customerName,
      revieweeId: confirmedBooking.workerUserId,
      revieweeName: confirmedBooking.workerName,
      reviewerRole: 'customer',
      overallRating: 5,
      criteriaScores: {},
      comment: 'Should fail',
    });
    expect(uncompletedAttempt.ok).toBe(false);

    const selfReviewAttempt = store.submitReview({
      bookingId: 'book-2',
      reviewerId: 'demo-worker-user-2',
      reviewerName: 'Suresh Nair',
      revieweeId: 'demo-worker-user-2',
      revieweeName: 'Suresh Nair',
      reviewerRole: 'worker',
      overallRating: 5,
      criteriaScores: {},
      comment: 'Self review',
    });
    expect(selfReviewAttempt.ok).toBe(false);
  });

  it('blocks unauthorized client-side role switch to admin', () => {
    const auth = useAuthStore.getState();
    auth.signInDemoUser('worker');
    useAuthStore.getState().switchActiveRole('admin');
    expect(useAuthStore.getState().user?.activeRole).toBe('worker');
  });
});
