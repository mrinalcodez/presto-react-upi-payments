// apps/backend/src/adapters/BaseAdapter.ts

export interface PaymentInitParams {
    paymentIntentId: string;
    amount: number;
    currency: string;
    customerId: string;
    metadata?: Record<string, any>;
}

export interface PaymentConfirmParams {
    paymentIntentId: string;
    providerRef?: string;
    confirmationData?: Record<string, any>;
}

export interface PaymentResult {
    status:
    | "SUCCESS"
    | "FAILED"
    | "PENDING"
    | "PROCESSING";
    provider: string;
    providerRef?: string;
    errorCode?: string;
    errorMessage?: string;
    retryable?: boolean;
    nextAction?: {
        type: "REDIRECT" | "QR" | "OTP" | "POLL";
        payload?: any;
    };
}

export interface BaseAdapter {
    init(
        params: PaymentInitParams
    ): Promise<PaymentResult>;

    confirm(
        params: PaymentConfirmParams
    ): Promise<PaymentResult>;

    poll?(
        paymentIntentId: string
    ): Promise<PaymentResult>;
}
