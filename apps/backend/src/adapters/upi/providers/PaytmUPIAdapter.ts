// apps/backend/src/adapters/upi/providers/PaytmUPIAdapter.ts

import {
    BaseAdapter,
    PaymentInitParams,
    PaymentConfirmParams,
    PaymentResult,
} from "../../BaseAdapter";
import { buildUPIIntent } from "../intent/IntentBuilder";

/**
 * PaytmUPIAdapter
 *
 * UPI adapter for Paytm UPI via PSP / aggregator
 */
export class PaytmUPIAdapter implements BaseAdapter {
    constructor(
        private readonly client: UPIHttpClient,
        private readonly merchant: {
            vpa: string;
            name: string;
            merchantCode?: string;
        }
    ) { }

    /**
     * Initialize Paytm UPI payment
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
            note: "Paytm UPI Payment",
        });

        const txn = await this.client.createTransaction({
            paymentIntentId: params.paymentIntentId,
            amount: params.amount,
            intentUrl,
            app: "PAYTM",
        });

        return {
            status: "PENDING",
            provider: "paytm",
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
     * Confirm / poll Paytm UPI payment
     */
    async confirm(
        params: PaymentConfirmParams
    ): Promise<PaymentResult> {
        const status = await this.client.fetchStatus(
            params.paymentIntentId
        );

        return mapUPIStatus(status);
    }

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
 * Shared interfaces
 * ===================================================== */

export interface UPIHttpClient {
    createTransaction(params: {
        paymentIntentId: string;
        amount: number;
        intentUrl: string;
        app: "PAYTM" | "PHONEPE" | "GPAY";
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
    status: UPITransactionStatus
): PaymentResult {
    switch (status.status) {
        case "SUCCESS":
            return {
                status: "SUCCESS",
                provider: "paytm",
            };

        case "PENDING":
            return {
                status: "PENDING",
                provider: "paytm",
                retryable: true,
            };

        case "EXPIRED":
            return {
                status: "FAILED",
                provider: "paytm",
                errorCode: "UPI_EXPIRED",
                errorMessage:
                    "UPI request expired",
                retryable: false,
            };

        default:
            return {
                status: "FAILED",
                provider: "paytm",
                errorCode:
                    status.errorCode || "UPI_FAILED",
                errorMessage:
                    status.errorMessage ||
                    "UPI payment failed",
                retryable: false,
            };
    }
}
