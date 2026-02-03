// packages/react-sdk/src/methods/wallet/WalletAdapter.ts

import { confirmPayment } from "../../api/confirmPayment";

/**
 * Params required to execute a wallet payment
 */
export interface WalletPayParams {
    paymentIntentId: string;

    /**
     * Wallet provider
     * eg: paytm | phonepe | amazonpay
     */
    provider: string;

    /**
     * Saved wallet token (1-click)
     */
    walletToken?: string;

    /**
     * Any auth / redirect / OTP data
     */
    authData?: Record<string, any>;
}

/**
 * Normalized adapter result
 */
export interface WalletPayResult {
    status: "SUCCESS" | "PENDING" | "FAILED";
    errorCode?: string;
    errorMessage?: string;
    retryable?: boolean;
}

/**
 * WalletAdapter (SDK-side)
 *
 * Responsibilities:
 * - Forward wallet selection to backend
 * - Normalize async states
 * - Keep SDK PSP-agnostic
 */
export class WalletAdapter {
    readonly method = "wallet";

    async pay(
        params: WalletPayParams
    ): Promise<WalletPayResult> {
        const result = await confirmPayment({
            paymentIntentId: params.paymentIntentId,
            confirmationData: {
                provider: params.provider,
                walletToken: params.walletToken,
                authData: params.authData,
            },
            idempotencyKey: params.paymentIntentId,
        });

        return {
            status: normalizeStatus(result.status),
            errorCode: result.errorCode,
            errorMessage: result.errorMessage,
            retryable: result.retryable,
        };
    }

    /**
     * Most wallets are async (redirect / app switch)
     */
    supportsAsync(): boolean {
        return true;
    }
}

/**
 * Normalize backend → adapter status
 */
function normalizeStatus(
    status: "SUCCESS" | "PENDING" | "FAILED" | "PROCESSING"
): "SUCCESS" | "PENDING" | "FAILED" {
    if (status === "PROCESSING") {
        return "PENDING";
    }
    return status;
}
