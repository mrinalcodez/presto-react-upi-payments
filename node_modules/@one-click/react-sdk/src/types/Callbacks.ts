export type CheckoutState =
    | "IDLE"
    | "INITIALIZING"
    | "READY"
    | "CREATING_PAYMENT"
    | "AWAITING_METHOD_SELECTION"
    | "REQUIRES_ACTION"
    | "CONFIRMING"
    | "PENDING"
    | "SUCCESS"
    | "FAILED";

export interface CheckoutResult {
    merchantConfig?: any;
    savedTokens?: any[];
    payment?: any;
    nextAction?: any;
    result?: any;
}

export interface CheckoutCallbacks {
    onStateChange?: (
        state: CheckoutState,
        data?: CheckoutResult
    ) => void;

    onSuccess?: (result: any) => void;
    onPending?: (result: any) => void;
    onFailure?: (result: any) => void;
}
