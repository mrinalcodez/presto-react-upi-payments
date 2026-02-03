// packages/react-sdk/src/methods/upi/UPIAdapter.ts

import { confirmPayment } from "../../api/confirmPayment";

/**
 * Params required to execute a UPI payment
 */
export interface UPIPayParams {
    paymentIntentId: string;

    /**
     * For collect flows
     */
    vpa?: string;

    /**
     * Saved UPI token (1-click)
     */
    upiToken?: string;

    /**
     * Preferred intent app (optional)
     * eg: phonepe, gpay
     */
    intentApp?: string;
}

/**
 * Normalized adapter result
 */
export interface UPIPayResult {
    status: "SUCCESS" | "PENDING" | "FAILED";
    errorCode?: string;
    errorMessage?: string;
    retryable?: boolean;
}

/**
 * UPI Adapter (SDK-side)
 *
 * Responsibilities:
 * - Forward UPI intent details to backend
 * - Normalize async states
 * - Let backend handle routing + PSP logic
 */
export class UPIAdapter {
    readonly method = "upi";

    async pay(
        params: UPIPayParams
    ): Promise<UPIPayResult> {
        const result = await confirmPayment({
            paymentIntentId: params.paymentIntentId,
            confirmationData: {
                vpa: params.vpa,
                upiToken: params.upiToken,
                intentApp: params.intentApp,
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
     * UPI is always async-capable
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
