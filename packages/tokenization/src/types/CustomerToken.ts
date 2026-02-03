// packages/tokenization/src/types/CustomerToken.ts

/**
 * CustomerToken
 *
 * Represents a tokenized payment instrument
 * belonging to a customer.
 *
 * IMPORTANT:
 * - This NEVER contains raw payment data
 * - Safe to send to frontend
 */
export interface CustomerToken {
    /**
     * Opaque token identifier
     */
    tokenId: string;

    /**
     * Payment method type
     */
    method: "card" | "upi" | "wallet";

    /**
     * Provider / network
     * eg: visa, mastercard, gpay, paytm
     */
    provider: string;

    /**
     * Human-readable label
     * eg: "HDFC Visa"
     */
    label: string;

    /**
     * Last 4 digits (cards only)
     */
    last4?: string;

    /**
     * Masked identifier
     * eg: user@okhdfcbank
     */
    masked?: string;

    /**
     * Whether this token is default
     */
    isDefault?: boolean;

    /**
     * Token expiry (epoch ms)
     */
    expiresAt?: number;

    /**
     * Creation timestamp (epoch ms)
     */
    createdAt: number;

    /**
     * Optional metadata
     */
    metadata?: Record<string, any>;
}
