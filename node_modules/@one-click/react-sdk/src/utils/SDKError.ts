// packages/react-sdk/src/utils/SDKError.ts

/**
 * SDKError
 *
 * Canonical error type for the Smart Checkout SDK.
 * All errors thrown by the SDK should be instances of this class.
 */
export class SDKError extends Error {
    /**
     * Stable machine-readable error code
     * eg: PAYMENT_FAILED, NETWORK_ERROR
     */
    readonly code: string;

    /**
     * Whether the operation can be retried safely
     */
    readonly retryable: boolean;

    /**
     * Optional HTTP status
     */
    readonly status?: number;

    /**
     * Optional underlying error
     */
    readonly cause?: unknown;

    constructor(params: {
        code: string;
        message: string;
        retryable?: boolean;
        status?: number;
        cause?: unknown;
    }) {
        super(params.message);

        this.name = "SDKError";
        this.code = params.code;
        this.retryable = params.retryable ?? false;
        this.status = params.status;
        this.cause = params.cause;
    }
}

/**
 * Helper to normalize unknown errors into SDKError
 */
export function normalizeError(
    error: unknown
): SDKError {
    if (error instanceof SDKError) {
        return error;
    }

    if (error instanceof Error) {
        return new SDKError({
            code: "UNKNOWN_ERROR",
            message: error.message,
            cause: error,
        });
    }

    return new SDKError({
        code: "UNKNOWN_ERROR",
        message: "An unknown error occurred",
        cause: error,
    });
}
