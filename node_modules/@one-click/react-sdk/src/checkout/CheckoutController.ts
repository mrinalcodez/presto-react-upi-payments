// packages/react-sdk/src/checkout/CheckoutController.ts

import { createPayment } from "../api/createPayment";
import { confirmPayment } from "../api/confirmPayment";
import { fetchMerchantConfig } from "../api/fetchMerchantConfig";
import { fetchTokens } from "../api/fetchTokens";

import {
    CheckoutCallbacks,
    CheckoutState,
    CheckoutResult,
} from "../types/Callbacks";
import {
    CreatePaymentResponse,
    ConfirmPaymentResponse,
} from "../types/Payment";

/**
 * CheckoutController orchestrates the entire checkout lifecycle
 * It is UI-agnostic and can be used by hooks or components
 */
export class CheckoutController {
    private merchantConfig: Awaited<
        ReturnType<typeof fetchMerchantConfig>
    > | null = null;

    private savedTokens: Awaited<
        ReturnType<typeof fetchTokens>
    > = [];

    private paymentIntentId: string | null = null;
    private state: CheckoutState = "IDLE";

    constructor(
        private readonly callbacks: CheckoutCallbacks
    ) { }

    /**
     * Initialize checkout
     * Fetch merchant config + saved tokens in parallel
     */
    async init(customerId: string) {
        this.updateState("INITIALIZING");

        const [config, tokens] = await Promise.all([
            fetchMerchantConfig(),
            fetchTokens({ customerId }),
        ]);

        this.merchantConfig = config;
        this.savedTokens = tokens;

        this.updateState("READY", {
            merchantConfig: config,
            savedTokens: tokens,
        });
    }

    /**
     * Start a new payment
     */
    async startPayment(params: {
        amount: number;
        currency: string;
        customer: {
            id: string;
            phone?: string;
            email?: string;
        };
        metadata?: Record<string, any>;
        preferredMethod?: "upi" | "card" | "wallet";
        idempotencyKey?: string;
    }) {
        this.updateState("CREATING_PAYMENT");

        const payment = await createPayment(params);

        this.paymentIntentId = payment.paymentIntentId;

        this.handleCreatePaymentResponse(payment);
    }

    /**
     * Confirm payment after user action (UPI approve, OTP, etc.)
     */
    async confirm(confirmationData?: Record<string, any>) {
        if (!this.paymentIntentId) {
            throw new Error("No active payment intent");
        }

        this.updateState("CONFIRMING");

        const result = await confirmPayment({
            paymentIntentId: this.paymentIntentId,
            confirmationData,
            idempotencyKey: this.paymentIntentId,
        });

        this.handleConfirmPaymentResponse(result);
    }

    /**
     * INTERNALS
     */

    private handleCreatePaymentResponse(
        payment: CreatePaymentResponse
    ) {
        if (payment.status === "CREATED") {
            this.updateState("AWAITING_METHOD_SELECTION", {
                payment,
            });
            return;
        }

        if (
            payment.status === "REQUIRES_ACTION" &&
            payment.nextAction
        ) {
            this.updateState("REQUIRES_ACTION", {
                payment,
                nextAction: payment.nextAction,
            });
            return;
        }
    }

    private handleConfirmPaymentResponse(
        result: ConfirmPaymentResponse
    ) {
        switch (result.status) {
            case "SUCCESS":
                this.updateState("SUCCESS", { result });
                this.callbacks.onSuccess?.(result);
                break;

            case "PENDING":
                this.updateState("PENDING", { result });
                this.callbacks.onPending?.(result);
                break;

            case "FAILED":
                this.updateState("FAILED", { result });
                this.callbacks.onFailure?.(result);
                break;

            default:
                this.updateState("FAILED", { result });
                this.callbacks.onFailure?.(result);
        }
    }

    private updateState(
        state: CheckoutState,
        payload?: CheckoutResult
    ) {
        this.state = state;
        this.callbacks.onStateChange?.(state, payload);
    }

    /**
     * Expose current state (read-only)
     */
    getState(): CheckoutState {
        return this.state;
    }
}
