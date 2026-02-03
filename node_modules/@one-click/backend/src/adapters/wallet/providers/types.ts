// apps/backend/src/adapters/wallet/providers/types.ts

import { PaymentResult } from "../../BaseAdapter";

/* =====================================================
 * Wallet HTTP client (implemented elsewhere)
 * ===================================================== */

export interface WalletHttpClient {
    createSession(params: {
        paymentIntentId: string;
        amount: number;
        currency: string;
        wallet: "GPAY" | "PHONEPE" | "PAYTM";
    }): Promise<{
        referenceId: string;
        redirectUrl: string;
    }>;

    fetchStatus(
        paymentIntentId: string
    ): Promise<WalletTransactionStatus>;
}

/* =====================================================
 * Wallet transaction status
 * ===================================================== */

export interface WalletTransactionStatus {
    status: "SUCCESS" | "PENDING" | "FAILED" | "EXPIRED";
    errorCode?: string;
    errorMessage?: string;
}

/* =====================================================
 * Shared status mapper
 * ===================================================== */

export function mapWalletStatus(
    status: WalletTransactionStatus,
    provider: string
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
                errorCode: "WALLET_EXPIRED",
                errorMessage:
                    "Wallet payment session expired",
                retryable: false,
            };

        default:
            return {
                status: "FAILED",
                provider,
                errorCode:
                    status.errorCode || "WALLET_PAYMENT_FAILED",
                errorMessage:
                    status.errorMessage ||
                    "Wallet payment failed",
                retryable: false,
            };
    }
}
