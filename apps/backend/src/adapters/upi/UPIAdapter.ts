// apps/backend/src/adapters/upi/UPIAdapter.ts

import {
    BaseAdapter,
    PaymentInitParams,
    PaymentConfirmParams,
    PaymentResult,
} from "../BaseAdapter";

/**
 * UPIAdapter
 *
 * Method-level adapter for UPI payments.
 * Delegates execution to a provider-specific UPI adapter
 * (GPay, PhonePe, Paytm, etc).
 */
export class UPIAdapter implements BaseAdapter {
    constructor(
        private readonly providerAdapter: BaseAdapter
    ) { }

    /**
     * Initialize UPI payment
     * (create intent / collect / QR)
     */
    async init(
        params: PaymentInitParams
    ): Promise<PaymentResult> {
        return this.providerAdapter.init(params);
    }

    /**
     * Confirm UPI payment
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
            provider: "upi",
            retryable: true,
        };
    }
}
