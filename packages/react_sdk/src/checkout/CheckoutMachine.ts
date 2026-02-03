// packages/react-sdk/src/checkout/CheckoutMachine.ts

/**
 * Checkout UI states
 */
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

/**
 * Events that cause state transitions
 */
export type CheckoutEvent =
    | { type: "INIT" }
    | { type: "INIT_SUCCESS" }
    | { type: "START_PAYMENT" }
    | { type: "PAYMENT_CREATED"; requiresAction?: boolean }
    | { type: "USER_ACTION_REQUIRED" }
    | { type: "CONFIRM" }
    | { type: "PAYMENT_PENDING" }
    | { type: "PAYMENT_SUCCESS" }
    | { type: "PAYMENT_FAILED" }
    | { type: "RESET" };

/**
 * Allowed state transitions
 */
const transitions: Record<
    CheckoutState,
    Partial<Record<CheckoutEvent["type"], CheckoutState>>
> = {
    IDLE: {
        INIT: "INITIALIZING",
    },

    INITIALIZING: {
        INIT_SUCCESS: "READY",
        PAYMENT_FAILED: "FAILED",
    },

    READY: {
        START_PAYMENT: "CREATING_PAYMENT",
    },

    CREATING_PAYMENT: {
        PAYMENT_CREATED: "AWAITING_METHOD_SELECTION",
        USER_ACTION_REQUIRED: "REQUIRES_ACTION",
        PAYMENT_FAILED: "FAILED",
    },

    AWAITING_METHOD_SELECTION: {
        CONFIRM: "CONFIRMING",
        PAYMENT_FAILED: "FAILED",
    },

    REQUIRES_ACTION: {
        CONFIRM: "CONFIRMING",
        PAYMENT_FAILED: "FAILED",
    },

    CONFIRMING: {
        PAYMENT_PENDING: "PENDING",
        PAYMENT_SUCCESS: "SUCCESS",
        PAYMENT_FAILED: "FAILED",
    },

    PENDING: {
        PAYMENT_SUCCESS: "SUCCESS",
        PAYMENT_FAILED: "FAILED",
    },

    SUCCESS: {
        RESET: "IDLE",
    },

    FAILED: {
        RESET: "IDLE",
    },
};

/**
 * Deterministic checkout state machine
 */
export class CheckoutMachine {
    private currentState: CheckoutState = "IDLE";

    /**
     * Get current state
     */
    getState(): CheckoutState {
        return this.currentState;
    }

    /**
     * Transition state based on event
     * Throws on invalid transitions (fail fast)
     */
    transition(event: CheckoutEvent): CheckoutState {
        const nextState =
            transitions[this.currentState]?.[event.type];

        if (!nextState) {
            throw new Error(
                `Invalid checkout transition: ${this.currentState} → ${event.type}`
            );
        }

        this.currentState = nextState;
        return this.currentState;
    }

    /**
     * Whether checkout is in a terminal state
     */
    isTerminal(): boolean {
        return (
            this.currentState === "SUCCESS" ||
            this.currentState === "FAILED"
        );
    }

    /**
     * Reset machine back to idle
     */
    reset() {
        this.currentState = "IDLE";
    }
}
