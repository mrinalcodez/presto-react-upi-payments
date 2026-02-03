// packages/tokenization/src/client/TokenCache.ts

/**
 * TokenCache
 *
 * Client-side cache for tokenized payment instruments.
 *
 * Design goals:
 * - Prevent unnecessary refetches
 * - Keep tokens scoped to customer + device
 * - Never persist sensitive data long-term
 * - Safe fallback on cache miss
 */

export interface CachedToken<T = any> {
    token: T;
    expiresAt?: number; // epoch ms (optional)
}

export class TokenCache<T = any> {
    private cache = new Map<string, CachedToken<T>>();

    /**
     * Build a deterministic cache key
     */
    private buildKey(params: {
        customerId: string;
        type: string;
        fingerprint?: string;
    }): string {
        return [
            params.customerId,
            params.type,
            params.fingerprint ?? "default",
        ].join(":");
    }

    /**
     * Get a token from cache (if valid)
     */
    get(params: {
        customerId: string;
        type: string;
        fingerprint?: string;
    }): T | null {
        const key = this.buildKey(params);
        const entry = this.cache.get(key);

        if (!entry) return null;

        if (
            entry.expiresAt &&
            entry.expiresAt <= Date.now()
        ) {
            this.cache.delete(key);
            return null;
        }

        return entry.token;
    }

    /**
     * Set a token in cache
     */
    set(params: {
        customerId: string;
        type: string;
        fingerprint?: string;
        token: T;
        ttlMs?: number;
    }): void {
        const key = this.buildKey(params);

        this.cache.set(key, {
            token: params.token,
            expiresAt: params.ttlMs
                ? Date.now() + params.ttlMs
                : undefined,
        });
    }

    /**
     * Remove a specific cached token
     */
    delete(params: {
        customerId: string;
        type: string;
        fingerprint?: string;
    }): void {
        const key = this.buildKey(params);
        this.cache.delete(key);
    }

    /**
     * Clear all cached tokens
     * (eg: logout, customer switch)
     */
    clear(): void {
        this.cache.clear();
    }
}
