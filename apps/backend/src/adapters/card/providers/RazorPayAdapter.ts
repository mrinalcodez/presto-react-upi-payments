// apps/backend/src/adapters/card/providers/RazorPayAdapter.ts

import {
    BaseAdapter,
    PaymentInitParams,
    PaymentConfirmParams,
    PaymentResult,
} from "../../BaseAdapter";

/**
 * RazorPayAdapter
 *
 * Card adapter for Razorpay
 * Handles:
 * - Order creation
 * - Payment confirmation
 * - Status mapping
 */
export class RazorPayAdapter implements BaseAdapter {
    constructor(
        private readonly client: RazorPayHttpClient
    ) { }

    /**
     * Initialize a card payment
     * Creates a Razorpay order
     */
    async init(
        params: PaymentInitParams
    ): Promise<PaymentResult> {
        const order = await this.client.createOrder({
            receipt: params.paymentIntentId,
            amount: params.amount,
            currency: params.currency,
            notes: params.metadata,
        });

        return {
            status: "PENDING",
            provider: "razorpay",
            providerRef: order.id,
            nextAction: {
                type: "REDIRECT",
                payload: {
                    orderId: order.id,
                    key: order.key,
                },
            },
        };
    }

    /**
     * Confirm a Razorpay payment
     * Usually called after frontend success callback
     */
    async confirm(
        params: PaymentConfirmParams
    ): Promise<PaymentResult> {
        const payment = await this.client.fetchPayment(
            params.providerRef!
        );

        return mapPaymentStatus(payment);
    }
}

/* =====================================================
 * Razorpay HTTP client interface
 * ===================================================== */

export interface RazorPayHttpClient {
    createOrder(params: {
        receipt: string;
        amount: number;
        currency: string;
        notes?: Record<string, any>;
    }): Promise<RazorPayOrder>;

    fetchPayment(
        paymentId: string
    ): Promise<RazorPayPayment>;
}

/* =====================================================
 * Razorpay response types (simplified)
 * ===================================================== */

interface RazorPayOrder {
    id: string;
    amount: number;
    currency: string;
    key: string; // public key to open checkout
}

interface RazorPayPayment {
    id: string;
    status:
    | "created"
    | "authorized"
    | "captured"
    | "failed";
    error_code?: string;
    error_description?: string;
}

/* =====================================================
 * Status mapping
 * ===================================================== */

function mapPaymentStatus(
    payment: RazorPayPayment
): PaymentResult {
    switch (payment.status) {
        case "captured":
            return {
                status: "SUCCESS",
                provider: "razorpay",
                providerRef: payment.id,
            };

        case "authorized":
            return {
                status: "PROCESSING",
                provider: "razorpay",
                providerRef: payment.id,
                retryable: true,
            };

        case "created":
            return {
                status: "PENDING",
                provider: "razorpay",
                providerRef: payment.id,
                retryable: true,
            };

        default:
            return {
                status: "FAILED",
                provider: "razorpay",
                providerRef: payment.id,
                errorCode:
                    payment.error_code || "PAYMENT_FAILED",
                errorMessage:
                    payment.error_description ||
                    "Razorpay payment failed",
                retryable: false,
            };
    }
}
