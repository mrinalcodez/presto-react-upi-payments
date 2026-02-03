// packages/react-sdk/src/api/createPayment.ts

import { ApiClient } from "./httpClient";
import { SDKError } from "../utils/SDKError";
import {
    CreatePaymentParams,
    CreatePaymentResponse,
} from "../types/Payment";

/**
 * Create a new payment intent
 * This is always the first step in checkout
 */
export async function createPayment(
    params: CreatePaymentParams
): Promise<CreatePaymentResponse> {
    validateParams(params);

    try {
        const response =
            await ApiClient.post<CreatePaymentResponse>(
                "/payments",
                {
                    amount: params.amount,
                    currency: params.currency,
                    customer: params.customer,
                    metadata: params.metadata,
                    preferredMethod: params.preferredMethod,
                },
                {
                    headers: {
                        ...(params.idempotencyKey && {
                            "Idempotency-Key": params.idempotencyKey,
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
 * Validate SDK-level arguments
 */
function validateParams(params: CreatePaymentParams) {
    if (!params.amount || params.amount <= 0) {
        throw new SDKError({
            code: "INVALID_AMOUNT",
            message: "Amount must be greater than zero",
            retryable: false,
        });
    }

    if (!params.currency) {
        throw new SDKError({
            code: "INVALID_CURRENCY",
            message: "Currency is required",
            retryable: false,
        });
    }

    if (!params.customer?.id) {
        throw new SDKError({
            code: "INVALID_CUSTOMER",
            message: "Customer id is required",
            retryable: false,
        });
    }
}

/**
 * Normalize backend response
 */
function normalizeResponse(
    res: CreatePaymentResponse
): CreatePaymentResponse {
    return {
        paymentIntentId: res.paymentIntentId,
        amount: res.amount,
        currency: res.currency,
        availableMethods: res.availableMethods,
        savedMethods: res.savedMethods,
        status: res.status,
        nextAction: res.nextAction,
    };
}

/**
 * Convert backend error → SDKError
 */
function mapToSDKError(err: any): SDKError {
    if (err?.response?.data) {
        const data = err.response.data;

        return new SDKError({
            code: data.code || "PAYMENT_CREATION_FAILED",
            message:
                data.message || "Unable to create payment",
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
