// packages/payment-core/src/orchestrator/PaymentOrchestrator.ts

import { AdapterRegistry } from "../adapters/AdapterRegistry";
import { BaseAdapter, AdapterResult } from "../adapters/BaseAdapter";
import { PaymentIntent } from "../types/PaymentIntent";
import { StateMachine } from "./StateMachine";

export interface OrchestratorOptions {
    idempotencyKey?: string;
    timeoutMs?: number;
    maxRetries?: number;
}

export class PaymentOrchestrator {
    private readonly stateMachine = new StateMachine();

    async execute(
        intent: PaymentIntent,
        options: OrchestratorOptions = {}
    ): Promise<AdapterResult> {
        this.stateMachine.transition("START");

        const adapters = this.selectAdapters(intent);

        if (adapters.length === 0) {
            throw new Error(
                `No adapters available for method: ${intent.method}`
            );
        }

        this.stateMachine.transition("PROCESS");

        let lastError: AdapterResult | null = null;
        let attempts = 0;

        for (const adapter of adapters) {
            if (
                options.maxRetries !== undefined &&
                attempts >= options.maxRetries
            ) {
                break;
            }

            attempts++;

            try {
                await adapter.init();

                const result = await adapter.pay(intent, {
                    idempotencyKey: options.idempotencyKey,
                    timeoutMs: options.timeoutMs,
                });

                if (result.status === "SUCCESS") {
                    this.stateMachine.transition("SUCCESS");
                    return result;
                }

                if (result.status === "PENDING") {
                    this.stateMachine.transition("PENDING");
                    return result;
                }

                // FAILED
                lastError = result;
            } catch (err: any) {
                lastError = {
                    success: false,
                    status: "FAILED",
                    paymentId: intent.id,
                    errorMessage: err?.message || "Adapter execution failed",
                };
            }
        }

        this.stateMachine.transition("FAIL");

        return (
            lastError ?? {
                success: false,
                status: "FAILED",
                paymentId: intent.id,
                errorMessage: "All payment attempts failed",
            }
        );
    }

    /**
     * Select and order adapters for a payment intent
     */
    private selectAdapters(intent: PaymentIntent): BaseAdapter[] {
        const adapters = AdapterRegistry.getByMethod(intent.method);

        return adapters
            .filter((adapter) => {
                const health = adapter.getHealth();
                return !health.isDegraded;
            })
            .sort((a, b) => {
                const hA = a.getHealth();
                const hB = b.getHealth();

                // Priority first, then success rate
                if (a.priority !== b.priority) {
                    return a.priority - b.priority;
                }

                return hB.successRate - hA.successRate;
            });
    }
}
