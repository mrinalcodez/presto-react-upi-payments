export interface ConfirmPaymentResponse {
    paymentIntentId: string;

    status:
    | "PROCESSING"
    | "PENDING"
    | "SUCCESS"
    | "FAILED";

    method: "upi" | "card" | "wallet";
    provider: string;

    errorCode?: string;
    errorMessage?: string;

    retryable?: boolean;

    /**
     * Used by SDK to decide next UI step
     * Example: show UPI pending screen
     */
    nextAction?: {
        type: "POLL" | "REDIRECT" | "NONE";
        intervalMs?: number;
    };
}

export interface CreatePaymentParams {
    amount: number;
    currency: string;

    customer: {
        id: string;
        phone?: string;
        email?: string;
    };

    metadata?: Record<string, any>;

    /**
     * Optional hint to backend
     * Backend may override based on rules
     */
    preferredMethod?: "upi" | "card" | "wallet";

    /**
     * Order / cart id
     */
    idempotencyKey?: string;
}

export interface CreatePaymentResponse {
    paymentIntentId: string;

    amount: number;
    currency: string;

    /**
     * Merchant-config + rule-engine filtered
     */
    availableMethods: Array<{
        method: "upi" | "card" | "wallet";
        providers: string[];
    }>;

    /**
     * Tokenized saved instruments (1-click)
     */
    savedMethods?: Array<{
        tokenId: string;
        method: "upi" | "card" | "wallet";
        label: string;
        provider: string;
        last4?: string;
    }>;

    status: "CREATED" | "REQUIRES_ACTION";

    /**
     * Used to auto-open UI (ex: UPI intent)
     */
    nextAction?: {
        type: "SHOW_SAVED_METHODS" | "SELECT_METHOD";
    };
}

export interface FetchTokensParams {
    customerId: string;
    forceRefresh?: boolean;
}

export interface FetchTokensResponse {
    tokens: Array<{
        tokenId: string;
        method: "upi" | "card" | "wallet";
        provider: string;
        label: string;
        last4?: string;
        isDefault?: boolean;
    }>;
}

export interface NormalizedToken {
    tokenId: string;
    method: "upi" | "card" | "wallet";
    provider: string;
    label: string;
    last4?: string;
    isDefault: boolean;
}
