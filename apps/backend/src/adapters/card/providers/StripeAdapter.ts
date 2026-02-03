// apps/backend/src/adapters/card/providers/StripeAdapter.ts

import {
    BaseAdapter,
    PaymentInitParams,
    PaymentConfirmParams,
    PaymentResult,
} from "../../BaseAdapter";

/**
 * StripeAdapter
 *
 * Card provider adapter for Stripe using Payment Intents.
 * Responsible ONLY for:
 * - Calling Stripe APIs
 * - Mapping Stripe responses to PaymentResult
 */
export class StripeAdapter implements BaseAdapter {
    constructor(
        private readonly client: StripeHttpClient
    ) { }

    /**
     * Initialize a card payment
     * Creates a Stripe PaymentIntent
     */
    async init(
        params: PaymentInitParams
    ): Promise<PaymentResult> {
        const intent = await this.client.createPaymentIntent(
            {
                amount: params.amount,
                currency: params.currency,
                metadata: {
                    paymentIntentId: params.paymentIntentId,
                    customerId: params.customerId,
                    ...params.metadata,
                },
            }
        );

        return mapStripeIntent(intent);
    }

    /**
     * Confirm a card payment
     * Used for 3DS completion or post-redirect confirmation
     */
    async confirm(
        params: PaymentConfirmParams
    ): Promise<PaymentResult> {
        const intent =
            await this.client.confirmPaymentIntent(
                params.providerRef!,
                params.confirmationData
            );

        return mapStripeIntent(intent);
    }
}

/* =====================================================
 * Stripe HTTP client interface
 * ===================================================== */

export interface StripeHttpClient {
    createPaymentIntent(params: {
        amount: number;
        currency: string;
        metadata?: Record<string, any>;
    }): Promise<StripePaymentIntent>;

    confirmPaymentIntent(
        paymentIntentId: string,
        confirmationData?: Record<string, any>
    ): Promise<StripePaymentIntent>;
}

/* =====================================================
 * Stripe response types (simplified)
 * ===================================================== */

interface StripePaymentIntent {
    id: string;
    status:
    | "requires_payment_method"
    | "requires_confirmation"
    | "requires_action"
    | "processing"
    | "succeeded"
    | "canceled";
    last_payment_error?: {
        code?: string;
        message?: string;
    };
    next_action?: {
        type: "redirect_to_url";
        redirect_to_url?: {
            url: string;
        };
    };
}

/* =====================================================
 * Status mapping
 * ===================================================== */

function mapStripeIntent(
    intent: StripePaymentIntent
): PaymentResult {
    switch (intent.status) {
        case "succeeded":
            return {
                status: "SUCCESS",
                provider: "stripe",
                providerRef: intent.id,
            };

        case "processing":
            return {
                status: "PROCESSING",
                provider: "stripe",
                providerRef: intent.id,
                retryable: true,
            };

        case "requires_action":
            return {
                status: "PENDING",
                provider: "stripe",
                providerRef: intent.id,
                nextAction: intent.next_action?.redirect_to_url
                    ? {
                        type: "REDIRECT",
                        payload: {
                            url: intent.next_action.redirect_to_url.url,
                        },
                    }
                    : undefined,
            };

        case "requires_payment_method":
        case "canceled":
            return {
                status: "FAILED",
                provider: "stripe",
                providerRef: intent.id,
                errorCode:
                    intent.last_payment_error?.code ||
                    "PAYMENT_FAILED",
                errorMessage:
                    intent.last_payment_error?.message ||
                    "Card payment failed",
                retryable: false,
            };

        default:
            return {
                status: "PENDING",
                provider: "stripe",
                providerRef: intent.id,
                retryable: true,
            };
    }
}
