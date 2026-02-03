// packages/payment-core/src/adapters/BaseAdapter.ts

import { PaymentIntent } from "../types/PaymentIntent";

/**
 * Standardized adapter result
 * Every adapter MUST map PSP responses to this shape
 */
export interface AdapterResult {
    success: boolean;

    status:
    | "AUTHORIZED"
    | "PENDING"
    | "SUCCESS"
    | "FAILED";

    paymentId: string;

    errorCode?: string;
    errorMessage?: string;

    raw?: unknown; // original PSP response (for logging/debug)
}

/**
 * Health metrics used by routing engine
 */
export interface AdapterHealth {
    successRate: number;   // last N transactions
    avgLatencyMs: number;
    isDegraded: boolean;
}

/**
 * Abstract base class for all payment adapters
 */
export abstract class BaseAdapter {
    /**
     * Logical payment method
     * Examples: upi | card | wallet
     */
    abstract readonly method: string;

    /**
     * PSP / Network / Provider
     * Examples: phonepe | gpay | visa | paytm
     */
    abstract readonly provider: string;

    /**
     * Priority hint (lower = preferred)
     * Can be overridden by routing engine
     */
    readonly priority: number = 100;

    /**
     * Initialize adapter (SDK load, auth keys, etc.)
     */
    abstract init(): Promise<void>;

    /**
     * Execute a payment
     */
    abstract pay(
        intent: PaymentIntent,
        options?: {
            idempotencyKey?: string;
            timeoutMs?: number;
        }
    ): Promise<AdapterResult>;

    /**
     * Poll payment status (mainly UPI / async flows)
     */
    poll?(
        paymentId: string
    ): Promise<AdapterResult>;

    /**
     * Cancel a pending payment (best-effort)
     */
    cancel?(
        paymentId: string
    ): Promise<void>;

    /**
     * Health signal used by smart routing
     * Default implementation is neutral
     */
    getHealth(): AdapterHealth {
        return {
            successRate: 1,
            avgLatencyMs: 0,
            isDegraded: false,
        };
    }

    /**
     * Capability flags
     */
    supports(): {
        mandates?: boolean;
        refunds?: boolean;
        async?: boolean;
    } {
        return {};
    }
}
