// apps/backend/src/adapters/card/providers/CheckoutAdapter.ts

import {
    BaseAdapter,
    PaymentInitParams,
    PaymentConfirmParams,
    PaymentResult,
} from "../../BaseAdapter";

/**
 * CheckoutAdapter
 *
 * Card provider adapter for Checkout.com–style gateways.
 * This adapter is responsible ONLY for:
 * - Talking to Checkout APIs
 * - Translating provider responses into PaymentResult
 */
export class CheckoutAdapter implements BaseAdapter {
    constructor(
        private readonly client: CheckoutHttpClient
    ) { }

    /**
     * Initialize card payment
     * Creates a payment / authorization at provider
     */
    async init(
        params: PaymentInitParams
    ): Promise<PaymentResult> {
        const response =
            await this.client.createPayment({
                reference: params.paymentIntentId,
                amount: params.amount,
                currency: params.currency,
                customerId: params.customerId,
                metadata: params.metadata,
            });

        return mapInitResponse(response);
    }

    /**
     * Confirm card payment
     * Used for 3DS completion or post-redirect confirmation
     */
    async confirm(
        params: PaymentConfirmParams
    ): Promise<PaymentResult> {
        const response =
            await this.client.confirmPayment({
                reference: params.paymentIntentId,
                providerRef: params.providerRef,
                confirmationData: params.confirmationData,
            });

        return mapConfirmResponse(response);
    }
}

/* =====================================================
 * Provider HTTP client interface
 * ===================================================== */

export interface CheckoutHttpClient {
    createPayment(params: {
        reference: string;
        amount: number;
        currency: string;
        customerId: string;
        metadata?: Record<string, any>;
    }): Promise<CheckoutInitResponse>;

    confirmPayment(params: {
        reference: string;
        providerRef?: string;
        confirmationData?: Record<string, any>;
    }): Promise<CheckoutConfirmResponse>;
}

/* =====================================================
 * Provider response types (simplified)
 * ===================================================== */

interface CheckoutInitResponse {
    id: string;
    status: "Authorized" | "Pending" | "Declined";
    redirectUrl?: string;
    errorCode?: string;
    errorMessage?: string;
}

interface CheckoutConfirmResponse {
    id: string;
    status: "Captured" | "Pending" | "Failed";
    errorCode?: string;
    errorMessage?: string;
}

/* =====================================================
 * Response mappers
 * ===================================================== */

function mapInitResponse(
    res: CheckoutInitResponse
): PaymentResult {
    switch (res.status) {
        case "Authorized":
            return {
                status: "SUCCESS",
                provider: "checkout",
                providerRef: res.id,
            };

        case "Pending":
            return {
                status: "PENDING",
                provider: "checkout",
                providerRef: res.id,
                nextAction: res.redirectUrl
                    ? {
                        type: "REDIRECT",
                        payload: {
                            url: res.redirectUrl,
                        },
                    }
                    : undefined,
            };

        default:
            return {
                status: "FAILED",
                provider: "checkout",
                providerRef: res.id,
                errorCode:
                    res.errorCode || "CARD_DECLINED",
                errorMessage:
                    res.errorMessage ||
                    "Card payment was declined",
                retryable: false,
            };
    }
}

function mapConfirmResponse(
    res: CheckoutConfirmResponse
): PaymentResult {
    switch (res.status) {
        case "Captured":
            return {
                status: "SUCCESS",
                provider: "checkout",
                providerRef: res.id,
            };

        case "Pending":
            return {
                status: "PENDING",
                provider: "checkout",
                providerRef: res.id,
                retryable: true,
            };

        default:
            return {
                status: "FAILED",
                provider: "checkout",
                providerRef: res.id,
                errorCode:
                    res.errorCode || "PAYMENT_FAILED",
                errorMessage:
                    res.errorMessage ||
                    "Payment confirmation failed",
                retryable: false,
            };
    }
}
