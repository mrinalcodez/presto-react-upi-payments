// packages/react-sdk/src/methods/card/CardAdapter.ts

import { confirmPayment } from "../../api/confirmPayment";

export interface CardPayResult {
    status: "SUCCESS" | "PENDING" | "FAILED";
    errorCode?: string;
    errorMessage?: string;
    retryable?: boolean;
}

export class CardAdapter {
    readonly method = "card";

    async pay(params: {
        paymentIntentId: string;
        cardToken: string;
        authData?: Record<string, any>;
    }): Promise<CardPayResult> {
        const result = await confirmPayment({
            paymentIntentId: params.paymentIntentId,
            confirmationData: {
                cardToken: params.cardToken,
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
}

/**
 * Normalize backend status → adapter status
 */
function normalizeStatus(
    status: "SUCCESS" | "PENDING" | "FAILED" | "PROCESSING"
): "SUCCESS" | "PENDING" | "FAILED" {
    if (status === "PROCESSING") {
        return "PENDING";
    }
    return status;
}
