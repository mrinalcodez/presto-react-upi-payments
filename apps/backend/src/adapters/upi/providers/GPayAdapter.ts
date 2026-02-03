// apps/backend/src/adapters/upi/providers/GPayAdapter.ts

import {
    BaseAdapter,
    PaymentInitParams,
    PaymentConfirmParams,
    PaymentResult,
} from "../../BaseAdapter";
import {
    buildUPIIntent,
} from "../intent/IntentBuilder";

/**
 * GPayAdapter
 *
 * UPI adapter for Google Pay via PSP / aggregator.
 *
 * Responsibilities:
 * - Build UPI intent / collect request
 * - Map PSP responses to PaymentResult
 *
 * Does NOT:
 * - Poll endlessly
 * - Update DB
 * - Handle webhooks
 */
export class GPayAdapter implements BaseAdapter {
    constructor(
        private readonly client: UPIHttpClient,
        private readonly merchant: {
            vpa: string;
            name: string;
            merchantCode?: string;
        }
    ) { }

    /**
     * Initialize UPI payment (Intent / Collect)
     */
    async init(
        params: PaymentInitParams
    ): Promise<PaymentResult> {
        // Build UPI intent
        const { intentUrl } = buildUPIIntent({
            payeeVpa: this.merchant.vpa,
            payeeName: this.merchant.name,
            amount: params.amount,
            transactionRef: params.paymentIntentId,
            merchantCode: this.merchant.merchantCode,
            note: "UPI Payment",
        });

        // Register transaction with PSP (optional but recommended)
        const txn = await this.client.createTransaction({
            paymentIntentId: params.paymentIntentId,
            amount: params.amount,
            intentUrl,
        });

        return {
            status: "PENDING",
            provider: "gpay",
            providerRef: txn.referenceId,
            nextAction: {
                type: "REDIRECT",
                payload: {
                    intentUrl,
                },
            },
        };
    }

    /**
     * Confirm / poll UPI payment
     */
    async confirm(
        params: PaymentConfirmParams
    ): Promise<PaymentResult> {
        const status = await this.client.fetchStatus(
            params.paymentIntentId
        );

        return mapUPIStatus(status);
    }

    /**
     * Optional polling hook
     */
    async poll(
        paymentIntentId: string
    ): Promise<PaymentResult> {
        const status =
            await this.client.fetchStatus(
                paymentIntentId
            );

        return mapUPIStatus(status);
    }
}

/* =====================================================
 * PSP / Aggregator HTTP client interface
 * ===================================================== */

export interface UPIHttpClient {
    createTransaction(params: {
        paymentIntentId: string;
        amount: number;
        intentUrl: string;
    }): Promise<{
        referenceId: string;
    }>;

    fetchStatus(
        paymentIntentId: string
    ): Promise<UPITransactionStatus>;
}

/* =====================================================
 * UPI status types (simplified)
 * ===================================================== */

interface UPITransactionStatus {
    status:
    | "SUCCESS"
    | "PENDING"
    | "FAILED"
    | "EXPIRED";
    errorCode?: string;
    errorMessage?: string;
}

/* =====================================================
 * Status mapping
 * ===================================================== */

function mapUPIStatus(
    status: UPITransactionStatus
): PaymentResult {
    switch (status.status) {
        case "SUCCESS":
            return {
                status: "SUCCESS",
                provider: "gpay",
            };

        case "PENDING":
            return {
                status: "PENDING",
                provider: "gpay",
                retryable: true,
            };

        case "EXPIRED":
            return {
                status: "FAILED",
                provider: "gpay",
                errorCode: "UPI_EXPIRED",
                errorMessage:
                    "UPI request expired",
                retryable: false,
            };

        default:
            return {
                status: "FAILED",
                provider: "gpay",
                errorCode:
                    status.errorCode || "UPI_FAILED",
                errorMessage:
                    status.errorMessage ||
                    "UPI payment failed",
                retryable: false,
            };
    }
}
