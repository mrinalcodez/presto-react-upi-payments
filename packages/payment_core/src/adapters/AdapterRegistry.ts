// packages/payment-core/src/adapters/AdapterRegistry.ts

import { BaseAdapter } from "./BaseAdapter";

/**
 * AdapterKey represents a unique payment method + provider combination
 * Examples:
 *  - upi:phonepe
 *  - card:visa
 *  - wallet:paytm
 */
export type AdapterKey = string;

export class AdapterRegistry {
    private static adapters: Map<AdapterKey, BaseAdapter> = new Map();

    /**
     * Register a payment adapter
     */
    static register(adapter: BaseAdapter) {
        const key = AdapterRegistry.buildKey(
            adapter.method,
            adapter.provider
        );

        if (AdapterRegistry.adapters.has(key)) {
            throw new Error(
                `Adapter already registered for ${key}`
            );
        }

        AdapterRegistry.adapters.set(key, adapter);
    }

    /**
     * Get a specific adapter
     */
    static get(method: string, provider: string): BaseAdapter {
        const key = AdapterRegistry.buildKey(method, provider);
        const adapter = AdapterRegistry.adapters.get(key);

        if (!adapter) {
            throw new Error(
                `No adapter found for ${key}`
            );
        }

        return adapter;
    }

    /**
     * Get all adapters for a payment method
     * Used for fallback routing
     */
    static getByMethod(method: string): BaseAdapter[] {
        return Array.from(AdapterRegistry.adapters.values()).filter(
            (adapter) => adapter.method === method
        );
    }

    /**
     * Check if adapter exists
     */
    static has(method: string, provider: string): boolean {
        const key = AdapterRegistry.buildKey(method, provider);
        return AdapterRegistry.adapters.has(key);
    }

    /**
     * Remove adapter (useful for hot reload / tests)
     */
    static unregister(method: string, provider: string) {
        const key = AdapterRegistry.buildKey(method, provider);
        AdapterRegistry.adapters.delete(key);
    }

    /**
     * Clear all adapters (mainly for testing)
     */
    static clear() {
        AdapterRegistry.adapters.clear();
    }

    /**
     * Internal key builder
     */
    private static buildKey(method: string, provider: string): AdapterKey {
        return `${method}:${provider}`.toLowerCase();
    }
}
