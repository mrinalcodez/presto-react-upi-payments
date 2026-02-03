// packages/payment-core/src/orchestrator/StateMachine.ts

export type PaymentState =
    | "IDLE"
    | "INITIATED"
    | "PROCESSING"
    | "PENDING"
    | "SUCCESS"
    | "FAILED"
    | "CANCELLED";

export type PaymentEvent =
    | "START"
    | "PROCESS"
    | "PENDING"
    | "SUCCESS"
    | "FAIL"
    | "CANCEL";

const transitions: Record<
    PaymentState,
    Partial<Record<PaymentEvent, PaymentState>>
> = {
    IDLE: {
        START: "INITIATED",
    },
    INITIATED: {
        PROCESS: "PROCESSING",
        CANCEL: "CANCELLED",
    },
    PROCESSING: {
        PENDING: "PENDING",
        SUCCESS: "SUCCESS",
        FAIL: "FAILED",
    },
    PENDING: {
        SUCCESS: "SUCCESS",
        FAIL: "FAILED",
        CANCEL: "CANCELLED",
    },
    SUCCESS: {},
    FAILED: {},
    CANCELLED: {},
};

export class StateMachine {
    private currentState: PaymentState = "IDLE";

    get state(): PaymentState {
        return this.currentState;
    }

    transition(event: PaymentEvent): PaymentState {
        const nextState = transitions[this.currentState]?.[event];

        if (!nextState) {
            throw new Error(
                `Invalid transition: ${this.currentState} → ${event}`
            );
        }

        this.currentState = nextState;
        return this.currentState;
    }

    isFinal(): boolean {
        return (
            this.currentState === "SUCCESS" ||
            this.currentState === "FAILED" ||
            this.currentState === "CANCELLED"
        );
    }
}
