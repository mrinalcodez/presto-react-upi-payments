// apps/backend/src/adapters/upi/intent/QRGenerator.ts

/**
 * QRGenerator
 *
 * Generates QR payloads for UPI payments.
 * This module does NOT render images —
 * it only prepares data consumable by QR libraries.
 */

/* =====================================================
 * Types
 * ===================================================== */

export interface QRCodeResult {
    /**
     * Raw data to encode in QR
     * (usually a UPI intent URL)
     */
    data: string;

    /**
     * Suggested QR size (px)
     */
    size: number;

    /**
     * Error correction level
     */
    errorCorrectionLevel: "L" | "M" | "Q" | "H";
}

export interface GenerateQRParams {
    /**
     * UPI intent URL
     * eg: upi://pay?pa=...
     */
    intentUrl: string;

    /**
     * Optional custom size
     */
    size?: number;

    /**
     * Optional error correction level
     */
    errorCorrectionLevel?: "L" | "M" | "Q" | "H";
}

/* =====================================================
 * Public API
 * ===================================================== */

/**
 * Generate QR payload for UPI intent
 */
export function generateUPIQR(
    params: GenerateQRParams
): QRCodeResult {
    validateParams(params);

    return {
        data: params.intentUrl,
        size: params.size ?? 256,
        errorCorrectionLevel:
            params.errorCorrectionLevel ?? "M",
    };
}

/* =====================================================
 * Helpers
 * ===================================================== */

function validateParams(params: GenerateQRParams) {
    if (!params.intentUrl) {
        throw new Error("intentUrl is required");
    }

    if (!params.intentUrl.startsWith("upi://")) {
        throw new Error(
            "Invalid UPI intent URL"
        );
    }

    if (params.size && params.size <= 0) {
        throw new Error("size must be > 0");
    }
}
