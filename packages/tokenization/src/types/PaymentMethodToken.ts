// packages/tokenization/src/types/PaymentMethodToken.ts

/**
 * Base shape for all payment method tokens
 * NEVER contains raw payment data
 */
export interface BasePaymentMethodToken {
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
     * eg: visa, mastercard, gpay, phonepe, paytm
     */
    provider: string;

    /**
     * Human-readable label
     * eg: "HDFC Visa", "GPay UPI"
     */
    label: string;

    /**
     * Whether token is active
     */
    active: boolean;

    /**
     * Creation timestamp (epoch ms)
     */
    createdAt: number;

    /**
     * Expiry timestamp (epoch ms), if applicable
     */
    expiresAt?: number;
}

/**
 * Card-specific token fields
 */
export interface CardToken
    extends BasePaymentMethodToken {
    method: "card";

    /**
     * Last 4 digits of card
     */
    last4: string;

    /**
     * Card network
     */
    network?: "visa" | "mastercard" | "amex" | "rupay";

    /**
     * Expiry (masked)
     */
    expiryMonth?: number;
    expiryYear?: number;
}

/**
 * UPI-specific token fields
 */
export interface UPIToken
    extends BasePaymentMethodToken {
    method: "upi";

    /**
     * Masked VPA
     * eg: user@****bank
     */
    maskedVpa: string;
}

/**
 * Wallet-specific token fields
 */
export interface WalletToken
    extends BasePaymentMethodToken {
    method: "wallet";

    /**
     * Wallet user identifier (masked)
     */
    maskedId?: string;
}

/**
 * Union type for all payment method tokens
 */
export type PaymentMethodToken =
    | CardToken
    | UPIToken
    | WalletToken;
