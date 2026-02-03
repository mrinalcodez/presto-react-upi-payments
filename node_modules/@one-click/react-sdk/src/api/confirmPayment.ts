// packages/react-sdk/src/api/confirmPayment.ts

import { SDKError } from "../utils/SDKError";
import { ApiClient } from "./httpClient";
import { ConfirmPaymentResponse } from "../types/Payment";

/**
 * Params required to confirm a payment
 */
export interface ConfirmPaymentParams {
    paymentIntentId: string;

    /**
     * For async flows (UPI, wallet)
     * Could be:
     * - upi_txn_id
     * - otp_reference
     */
    confirmationData?: Record<string, any>;

    /**
     * Idempotency key to avoid double confirmation
     */
    idempotencyKey?: string;
}

/**
 * Confirm or poll a payment intent
 */
export async function confirmPayment(
    params: ConfirmPaymentParams
): Promise<ConfirmPaymentResponse> {
    const { paymentIntentId, confirmationData, idempotencyKey } = params;

    if (!paymentIntentId) {
        throw new SDKError({
            code: "INVALID_ARGUMENTS",
            message: "paymentIntentId is required",
            retryable: false,
        });
    }

    try {
        const response =
            await ApiClient.post<ConfirmPaymentResponse>(
                `/payments/${paymentIntentId}/confirm`,
                {
                    confirmationData,
                },
                {
                    headers: {
                        ...(idempotencyKey && {
                            "Idempotency-Key": idempotencyKey,
                        }),
                    },
                }
            );

        return normalizeResponse(response);
    } catch (err: any) {
        throw mapToSDKError(err);
    }
}

/**
 * Normalize backend response into SDK-friendly shape
 */
function normalizeResponse(
    res: ConfirmPaymentResponse
): ConfirmPaymentResponse {
    return {
        paymentIntentId: res.paymentIntentId,
        status: res.status,
        method: res.method,
        provider: res.provider,
        errorCode: res.errorCode,
        errorMessage: res.errorMessage,
        retryable: res.retryable ?? false,
        nextAction: res.nextAction,
    };
}

/**
 * Convert API errors into SDKError
 */
function mapToSDKError(err: any): SDKError {
    if (err?.response?.data) {
        const data = err.response.data;

        return new SDKError({
            code: data.code || "PAYMENT_CONFIRM_FAILED",
            message:
                data.message || "Payment confirmation failed",
            retryable: Boolean(data.retryable),
            cause: err,
        });
    }

    return new SDKError({
        code: "NETWORK_ERROR",
        message: "Unable to reach payment server",
        retryable: true,
        cause: err,
    });
}
