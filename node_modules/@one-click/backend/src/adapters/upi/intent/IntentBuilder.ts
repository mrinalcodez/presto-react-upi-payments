// apps/backend/src/adapters/upi/intent/IntentBuilder.ts

/**
 * IntentBuilder
 *
 * Builds UPI intent URLs and QR payloads
 * in a provider-agnostic, deterministic way.
 *
 * This file contains NO network calls.
 */

/* =====================================================
 * Types
 * ===================================================== */

export interface UPIIntentParams {
    /**
     * Payee VPA (merchant)
     * eg: merchant@bank
     */
    payeeVpa: string;

    /**
     * Payee name
     */
    payeeName: string;

    /**
     * Amount in INR
     */
    amount: number;

    /**
     * Unique transaction reference
     * (paymentIntentId)
     */
    transactionRef: string;

    /**
     * Optional merchant code
     */
    merchantCode?: string;

    /**
     * Optional note shown in UPI apps
     */
    note?: string;
}

export interface UPIIntentResult {
    /**
     * UPI deep link
     */
    intentUrl: string;

    /**
     * Raw payload (for QR generation)
     */
    payload: Record<string, string>;
}

/* =====================================================
 * Public API
 * ===================================================== */

/**
 * Build UPI intent payload
 */
export function buildUPIIntent(
    params: UPIIntentParams
): UPIIntentResult {
    validateParams(params);

    const payload: Record<string, string> = {
        pa: params.payeeVpa,
        pn: params.payeeName,
        tr: params.transactionRef,
        am: params.amount.toFixed(2),
        cu: "INR",
    };

    if (params.merchantCode) {
        payload.mc = params.merchantCode;
    }

    if (params.note) {
        payload.tn = params.note;
    }

    const intentUrl = buildIntentUrl(payload);

    return {
        intentUrl,
        payload,
    };
}

/* =====================================================
 * Helpers
 * ===================================================== */

function buildIntentUrl(
    payload: Record<string, string>
): string {
    const query = Object.entries(payload)
        .map(
            ([key, value]) =>
                `${key}=${encodeURIComponent(value)}`
        )
        .join("&");

    return `upi://pay?${query}`;
}

function validateParams(params: UPIIntentParams) {
    if (!params.payeeVpa) {
        throw new Error("payeeVpa is required");
    }

    if (!params.payeeName) {
        throw new Error("payeeName is required");
    }

    if (!params.transactionRef) {
        throw new Error("transactionRef is required");
    }

    if (!params.amount || params.amount <= 0) {
        throw new Error("amount must be > 0");
    }
}
