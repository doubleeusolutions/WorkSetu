import { ENV } from './env';

export interface GatewayOrderRequest {
  bookingId: string;
  amountInr: number;
  payerName: string;
}

export interface GatewayOrderResponse {
  configured: boolean;
  message: string;
  orderId?: string;
}

/**
 * Isolated payment gateway adapter (future Razorpay integration).
 * Disabled until VITE_RAZORPAY_KEY_ID and backend secrets are configured.
 * Never simulates fake financial transactions.
 */
export async function createGatewayPaymentOrder(
  _request: GatewayOrderRequest
): Promise<GatewayOrderResponse> {
  if (!ENV.razorpayKeyId) {
    return {
      configured: false,
      message:
        'Online gateway payments are disabled until Razorpay credentials are configured. Record direct Cash, UPI, or Bank Transfer payments instead.',
    };
  }

  return {
    configured: true,
    message: 'Invoke Supabase Edge Function payment-gateway-adapter to initialize checkout.',
  };
}
