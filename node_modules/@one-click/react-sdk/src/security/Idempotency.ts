// packages/react-sdk/src/security/Idempotency.ts

/**
 * Idempotency
 *
 * SDK-side idempotency key generator.
 * Ensures retries do NOT create duplicate payments.
 *
 * Principles:
 * - Stable per operation
 * - Deterministic within a checkout flow
 * - Never regenerated mid-flow
 * - Cleared explicitly on reset/success
 */
export class Idempotency {
    private static cache: Map<string, string> = new Map();

    /**
     * Get or create an idempotency key
     */
    static get(params: {
        scope: "create_payment" | "confirm_payment";
        paymentIntentId?: string;
        orderId?: string;
    }): string {
        const cacheKey = Idempotency.buildCacheKey(params);

        if (Idempotency.cache.has(cacheKey)) {
            return Idempotency.cache.get(cacheKey)!;
        }

        const key = Idempotency.generate();
        Idempotency.cache.set(cacheKey, key);

        return key;
    }

    /**
     * Clear idempotency keys
     * Call this on checkout reset or success
     */
    static clear(scope?: "create_payment" | "confirm_payment") {
        if (!scope) {
            Idempotency.cache.clear();
            return;
        }

        for (const key of Idempotency.cache.keys()) {
            if (key.startsWith(scope)) {
                Idempotency.cache.delete(key);
            }
        }
    }

    /**
     * Build a deterministic cache key
     */
    private static buildCacheKey(params: {
        scope: string;
        paymentIntentId?: string;
        orderId?: string;
    }): string {
        return [
            params.scope,
            params.paymentIntentId ??
            params.orderId ??
            "global",
        ].join(":");
    }

    /**
     * Generate a cryptographically strong idempotency key
     */
    private static generate(): string {
        const random = crypto.getRandomValues(
            new Uint32Array(4)
        );

        return (
            "idem_" +
            Array.from(random)
                .map((n) => n.toString(16))
                .join("")
        );
    }
}
