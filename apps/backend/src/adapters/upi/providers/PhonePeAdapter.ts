// apps/backend/src/adapters/upi/providers/PhonePeAdapter.ts

import {
    BaseAdapter,
    PaymentInitParams,
    PaymentConfirmParams,
    PaymentResult,
} from "../../BaseAdapter";
import { buildUPIIntent } from "../intent/IntentBuilder";

/**
 * PhonePeAdapter
 *
 * UPI adapter for PhonePe via PSP / aggregator
 */
export class PhonePeAdapter implements BaseAdapter {
    constructor(
        private readonly client: UPIHttpClient,
        private readonly merchant: {
            vpa: string;
            name: string;
            merchantCode?: string;
        }
    ) { }

    /**
     * Initialize PhonePe UPI payment
     */
    async init(
        params: PaymentInitParams
    ): Promise<PaymentResult> {
        const { intentUrl } = buildUPIIntent({
            payeeVpa: this.merchant.vpa,
            payeeName: this.merchant.name,
            amount: params.amount,
            transactionRef: params.paymentIntentId,
            merchantCode: this.merchant.merchantCode,
            note: "PhonePe UPI Payment",
        });

        const txn = await this.client.createTransaction({
            paymentIntentId: params.paymentIntentId,
            amount: params.amount,
            intentUrl,
            app: "PHONEPE",
        });

        return {
            status: "PENDING",
            provider: "phonepe",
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
     * Confirm / poll PhonePe UPI payment
     */
    async confirm(
        params: PaymentConfirmParams
    ): Promise<PaymentResult> {
        const status = await this.client.fetchStatus(
            params.paymentIntentId
        );

        return mapUPIStatus(status, "phonepe");
    }

    async poll(
        paymentIntentId: string
    ): Promise<PaymentResult> {
        const status =
            await this.client.fetchStatus(
                paymentIntentId
            );

        return mapUPIStatus(status, "phonepe");
    }
}

/* =====================================================
 * Shared interfaces
 * ===================================================== */

export interface UPIHttpClient {
    createTransaction(params: {
        paymentIntentId: string;
        amount: number;
        intentUrl: string;
        app: "PHONEPE" | "PAYTM" | "GPAY";
    }): Promise<{
        referenceId: string;
    }>;

    fetchStatus(
        paymentIntentId: string
    ): Promise<UPITransactionStatus>;
}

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
 * Status mapper
 * ===================================================== */

function mapUPIStatus(
    status: UPITransactionStatus,
    provider: "phonepe" | "paytm"
): PaymentResult {
    switch (status.status) {
        case "SUCCESS":
            return {
                status: "SUCCESS",
                provider,
            };

        case "PENDING":
            return {
                status: "PENDING",
                provider,
                retryable: true,
            };

        case "EXPIRED":
            return {
                status: "FAILED",
                provider,
                errorCode: "UPI_EXPIRED",
                errorMessage:
                    "UPI request expired",
                retryable: false,
            };

        default:
            return {
                status: "FAILED",
                provider,
                errorCode:
                    status.errorCode || "UPI_FAILED",
                errorMessage:
                    status.errorMessage ||
                    "UPI payment failed",
                retryable: false,
            };
    }
}
