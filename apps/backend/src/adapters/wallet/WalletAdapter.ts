// apps/backend/src/adapters/wallet/WalletAdapter.ts

import {
    BaseAdapter,
    PaymentInitParams,
    PaymentConfirmParams,
    PaymentResult,
} from "../BaseAdapter";

/**
 * WalletAdapter
 *
 * Method-level adapter for wallet payments.
 * Delegates execution to a provider-specific wallet adapter
 * (Paytm, PhonePe, GPay, etc).
 */
export class WalletAdapter implements BaseAdapter {
    constructor(
        private readonly providerAdapter: BaseAdapter
    ) { }

    /**
     * Initialize wallet payment
     * (create wallet session / redirect)
     */
    async init(
        params: PaymentInitParams
    ): Promise<PaymentResult> {
        return this.providerAdapter.init(params);
    }

    /**
     * Confirm wallet payment
     * (poll or final confirmation)
     */
    async confirm(
        params: PaymentConfirmParams
    ): Promise<PaymentResult> {
        return this.providerAdapter.confirm(params);
    }

    /**
     * Optional polling hook
     */
    async poll(
        paymentIntentId: string
    ): Promise<PaymentResult> {
        if (this.providerAdapter.poll) {
            return this.providerAdapter.poll(
                paymentIntentId
            );
        }

        return {
            status: "PENDING",
            provider: "wallet",
            retryable: true,
        };
    }
}
