import { PrismaClient } from "@prisma/client";

export type PaymentMethod = "card" | "upi" | "wallet";
export type PaymentProvider =
    | "stripe"
    | "razorpay"
    | "checkout"
    | "gpay"
    | "phonepe"
    | "paytm"
    | "auto";

export interface RoutingDecision {
    method: PaymentMethod;
    provider: PaymentProvider;
    reason?: string;
}

export interface RoutePaymentInput {
    merchantId: string;
    amount: number;
    currency: string;
    preferredMethod?: PaymentMethod;
}

export class RoutingService {
    private prisma = new PrismaClient();

    /**
     * Decide which payment method + provider to use
     *
     * ⚠️ No adapter execution here
     */
    async routePayment(
        input: RoutePaymentInput
    ): Promise<RoutingDecision> {
        /**
         * 1️⃣ Resolve payment method
         * Priority:
         * - preferredMethod from client
         * - merchant defaults
         * - fallback
         */
        const method =
            input.preferredMethod ??
            (await this.getMerchantDefaultMethod(input.merchantId)) ??
            "card";

        /**
         * 2️⃣ Resolve provider
         * (simple rules for now)
         */
        const provider = this.selectProvider(method);

        return {
            method,
            provider,
            reason: "default_routing",
        };
    }

    /* ------------------------------------------------------------------ */
    /* INTERNAL HELPERS                                                     */
    /* ------------------------------------------------------------------ */

    private async getMerchantDefaultMethod(
        merchantId: string
    ): Promise<PaymentMethod | null> {
        // Placeholder for merchant config table
        // Example:
        // SELECT default_method FROM merchant_config WHERE merchant_id = ?

        return null;
    }

    private selectProvider(
        method: PaymentMethod
    ): PaymentProvider {
        /**
         * This is intentionally simple.
         * You will later plug in:
         * - HealthSignals
         * - RuleEngine
         * - Volume-based routing
         */

        switch (method) {
            case "card":
                return "stripe";

            case "upi":
                return "gpay";

            case "wallet":
                return "phonepe";

            default:
                return "auto";
        }
    }
}
