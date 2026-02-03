// packages/payment-core/src/types/PaymentIntent.ts

export interface PaymentIntent {
    id: string;

    amount: number;
    currency: string;

    customerId: string;

    method: "upi" | "card" | "wallet";

    metadata?: Record<string, any>;

    // method-specific payloads
    upi?: {
        vpa?: string;
        intentApp?: string;
    };

    card?: {
        token: string;
        last4?: string;
        network?: string;
    };

    wallet?: {
        provider: string;
    };
}
