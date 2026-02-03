// packages/payment-core/src/routing/RuleEngine.ts

import { BaseAdapter } from "../adapters/BaseAdapter";
import { HealthSignals } from "./HealthSignals";
import { PaymentIntent } from "../types/PaymentIntent";

/**
 * Merchant-configurable routing rules
 */
export interface RoutingRule {
    id: string;
    enabled: boolean;

    when?: {
        amountMin?: number;
        amountMax?: number;
        methods?: string[];
        countries?: string[];
    };

    action: {
        type: "PREFER" | "DEPRIORITIZE" | "DISABLE" | "AB_TEST";
        providers: string[];
        weight?: number; // used for AB_TEST
    };
}

/**
 * Context passed to rule engine
 */
export interface RoutingContext {
    merchantId?: string;
    country?: string;
    device?: "WEB" | "MOBILE";
}

/**
 * Final ranked adapter output
 */
export interface RankedAdapter {
    adapter: BaseAdapter;
    score: number;
}

/**
 * RuleEngine applies merchant + system routing logic
 */
export class RuleEngine {
    /**
     * Apply routing rules and return ranked adapters
     */
    static rankAdapters(
        adapters: BaseAdapter[],
        intent: PaymentIntent,
        rules: RoutingRule[] = [],
        context: RoutingContext = {}
    ): RankedAdapter[] {
        const scored: Map<BaseAdapter, number> = new Map();

        // Base score from priority
        adapters.forEach((adapter) => {
            scored.set(adapter, 100 - adapter.priority);
        });

        // Apply health signals
        adapters.forEach((adapter) => {
            const key = `${adapter.method}:${adapter.provider}`;
            const health = HealthSignals.get(key);

            let score = scored.get(adapter)!;

            score += health.successRate * 50;
            score -= health.avgLatencyMs / 100;

            if (health.isDegraded) {
                score -= 50;
            }

            scored.set(adapter, score);
        });

        // Apply merchant routing rules
        rules
            .filter((rule) => rule.enabled)
            .filter((rule) =>
                RuleEngine.matchesRule(rule, intent, context)
            )
            .forEach((rule) => {
                adapters.forEach((adapter) => {
                    if (!rule.action.providers.includes(adapter.provider)) {
                        return;
                    }

                    let score = scored.get(adapter)!;

                    switch (rule.action.type) {
                        case "PREFER":
                            score += 40;
                            break;

                        case "DEPRIORITIZE":
                            score -= 40;
                            break;

                        case "DISABLE":
                            score = -Infinity;
                            break;

                        case "AB_TEST":
                            score += Math.random() * (rule.action.weight ?? 10);
                            break;
                    }

                    scored.set(adapter, score);
                });
            });

        return Array.from(scored.entries())
            .filter(([, score]) => score > -Infinity)
            .map(([adapter, score]) => ({ adapter, score }))
            .sort((a, b) => b.score - a.score);
    }

    /**
     * Check if a rule applies to the current payment
     */
    private static matchesRule(
        rule: RoutingRule,
        intent: PaymentIntent,
        context: RoutingContext
    ): boolean {
        const when = rule.when;
        if (!when) return true;

        if (
            when.amountMin !== undefined &&
            intent.amount < when.amountMin
        ) {
            return false;
        }

        if (
            when.amountMax !== undefined &&
            intent.amount > when.amountMax
        ) {
            return false;
        }

        if (
            when.methods &&
            !when.methods.includes(intent.method)
        ) {
            return false;
        }

        if (
            when.countries &&
            context.country &&
            !when.countries.includes(context.country)
        ) {
            return false;
        }

        return true;
    }
}
