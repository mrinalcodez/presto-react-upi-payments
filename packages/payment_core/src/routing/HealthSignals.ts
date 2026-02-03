// packages/payment-core/src/routing/HealthSignals.ts

/**
 * Rolling window stats for adapter health
 */
export interface HealthWindow {
    total: number;
    success: number;
    failure: number;
    totalLatencyMs: number;
}

/**
 * Derived health signal
 */
export interface HealthSignal {
    successRate: number;     // 0 → 1
    avgLatencyMs: number;
    isDegraded: boolean;
    lastUpdated: number;
}

/**
 * HealthSignals tracks and evaluates adapter health
 * Safe for frontend + backend usage
 */
export class HealthSignals {
    private static readonly WINDOW_SIZE = 50;
    private static readonly DEGRADED_THRESHOLD = 0.7;
    private static readonly MAX_LATENCY_MS = 4000;

    private static store: Map<string, HealthWindow> = new Map();

    /**
     * Record an attempt
     */
    static record(
        adapterKey: string,
        success: boolean,
        latencyMs: number
    ) {
        const window = HealthSignals.store.get(adapterKey) ?? {
            total: 0,
            success: 0,
            failure: 0,
            totalLatencyMs: 0,
        };

        window.total += 1;
        window.totalLatencyMs += latencyMs;

        success ? window.success++ : window.failure++;

        // Rolling window cap
        if (window.total > HealthSignals.WINDOW_SIZE) {
            window.total--;
            window.success = Math.max(0, window.success - (success ? 0 : 1));
            window.failure = Math.max(0, window.failure - (success ? 1 : 0));
        }

        HealthSignals.store.set(adapterKey, window);
    }

    /**
     * Get health signal for routing decisions
     */
    static get(adapterKey: string): HealthSignal {
        const window = HealthSignals.store.get(adapterKey);

        if (!window || window.total === 0) {
            return {
                successRate: 1,
                avgLatencyMs: 0,
                isDegraded: false,
                lastUpdated: Date.now(),
            };
        }

        const successRate = window.success / window.total;
        const avgLatencyMs = window.totalLatencyMs / window.total;

        return {
            successRate,
            avgLatencyMs,
            isDegraded:
                successRate < HealthSignals.DEGRADED_THRESHOLD ||
                avgLatencyMs > HealthSignals.MAX_LATENCY_MS,
            lastUpdated: Date.now(),
        };
    }

    /**
     * Reset signals (mainly for tests / hot reload)
     */
    static reset(adapterKey?: string) {
        if (adapterKey) {
            HealthSignals.store.delete(adapterKey);
        } else {
            HealthSignals.store.clear();
        }
    }
}
