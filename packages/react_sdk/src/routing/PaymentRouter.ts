// packages/react-sdk/src/routing/FallbackStrategy.ts

import { NormalizedMerchantConfig } from "../types/MerchantConfig";

/**
 * Payment method types
 */
export type PaymentMethod = "upi" | "card" | "wallet";

/**
 * Failure information passed from adapters / backend
 */
export interface PaymentFailure {
    code?: string;
    message?: string;
    retryable?: boolean;
    method?: PaymentMethod;
}

/**
 * Result of fallback decision
 */
export interface FallbackResult {
    /**
     * Whether SDK should attempt another method
     */
    shouldFallback: boolean;

    /**
     * Next suggested payment method
     */
    nextMethod?: PaymentMethod;

    /**
     * Reason (for analytics / debugging)
     */
    reason?: string;
}

/**
 * FallbackStrategy
 *
 * SDK-side decision maker for what to do after a failure.
 * Backend already tried PSP-level fallbacks — this is UX-level fallback.
 */
export class FallbackStrategy {
    /**
     * Decide next best action after a payment failure
     */
    static decide(params: {
        failure: PaymentFailure;
        merchantConfig?: NormalizedMerchantConfig;
        attemptedMethods: PaymentMethod[];
    }): FallbackResult {
        const { failure, merchantConfig, attemptedMethods } =
            params;

        // Non-retryable → stop immediately
        if (failure.retryable === false) {
            return {
                shouldFallback: false,
                reason: "non_retryable_failure",
            };
        }

        // No merchant config → no safe fallback
        if (!merchantConfig) {
            return {
                shouldFallback: false,
                reason: "missing_merchant_config",
            };
        }

        // Determine allowed methods from merchant config
        const allowedMethods: PaymentMethod[] =
            merchantConfig.methods.map(
                (m) => m.method as PaymentMethod
            );

        // Remove already-attempted methods
        const remainingMethods = allowedMethods.filter(
            (method) => !attemptedMethods.includes(method)
        );

        if (remainingMethods.length === 0) {
            return {
                shouldFallback: false,
                reason: "no_remaining_methods",
            };
        }

        // Prefer UPI → Wallet → Card (UX-optimized order)
        const preferredOrder: PaymentMethod[] = [
            "upi",
            "wallet",
            "card",
        ];

        const nextMethod = preferredOrder.find((method) =>
            remainingMethods.includes(method)
        );

        if (!nextMethod) {
            return {
                shouldFallback: false,
                reason: "no_preferred_method_available",
            };
        }

        return {
            shouldFallback: true,
            nextMethod,
            reason: "fallback_available",
        };
    }
}
