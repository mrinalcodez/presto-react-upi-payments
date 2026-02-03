// apps/backend/src/adapters/card/CardAdapter.ts

import {
    BaseAdapter,
    PaymentInitParams,
    PaymentConfirmParams,
    PaymentResult,
} from "../BaseAdapter";

/**
 * CardAdapter
 *
 * Method-level adapter for cards.
 * Delegates all work to a provider-specific adapter
 * (Stripe, Razorpay, Checkout, etc).
 *
 * This layer:
 * - Is card-specific
 * - Is provider-agnostic
 * - Contains NO routing or retry logic
 */
export class CardAdapter implements BaseAdapter {
    constructor(
        private readonly providerAdapter: BaseAdapter
    ) { }

    /**
     * Initialize a card payment
     * (authorize / create charge / create payment intent)
     */
    async init(
        params: PaymentInitParams
    ): Promise<PaymentResult> {
        return this.providerAdapter.init(params);
    }

    /**
     * Confirm a card payment
     * (3DS completion, capture, final confirmation)
     */
    async confirm(
        params: PaymentConfirmParams
    ): Promise<PaymentResult> {
        return this.providerAdapter.confirm(params);
    }
}
