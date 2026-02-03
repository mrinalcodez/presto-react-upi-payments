// packages/react-sdk/src/checkout/useCheckout.ts

import { useCallback, useEffect, useRef, useState } from "react";

import { CheckoutController } from "./CheckoutController";
import { CheckoutMachine, CheckoutState } from "./CheckoutMachine";
import { CheckoutResult } from "../types/Callbacks";

/**
 * Input params for useCheckout
 */
export interface UseCheckoutParams {
    customer: {
        id: string;
        phone?: string;
        email?: string;
    };
}

/**
 * Public API returned by the hook
 */
export interface UseCheckoutReturn {
    state: CheckoutState;
    data?: CheckoutResult;

    init: () => Promise<void>;
    startPayment: (params: {
        amount: number;
        currency: string;
        metadata?: Record<string, any>;
        preferredMethod?: "upi" | "card" | "wallet";
        idempotencyKey?: string;
    }) => Promise<void>;

    confirm: (confirmationData?: Record<string, any>) => Promise<void>;
    reset: () => void;
}

/**
 * React hook for Smart Checkout
 */
export function useCheckout(
    params: UseCheckoutParams
): UseCheckoutReturn {
    const { customer } = params;

    const machineRef = useRef<CheckoutMachine | null>(null);
    const controllerRef = useRef<CheckoutController | null>(null);

    const [state, setState] = useState<CheckoutState>("IDLE");
    const [data, setData] = useState<CheckoutResult | undefined>();

    /**
     * Lazily initialize machine + controller once
     */
    if (!machineRef.current) {
        machineRef.current = new CheckoutMachine();
    }

    if (!controllerRef.current) {
        controllerRef.current = new CheckoutController({
            onStateChange: (nextState, payload) => {
                setState(nextState);
                setData(payload);
            },
        });
    }

    /**
     * Init checkout (merchant config + tokens)
     */
    const init = useCallback(async () => {
        const machine = machineRef.current!;
        const controller = controllerRef.current!;

        machine.transition({ type: "INIT" });
        setState(machine.getState());

        try {
            await controller.init(customer.id);
            machine.transition({ type: "INIT_SUCCESS" });
            setState(machine.getState());
        } catch (err) {
            machine.transition({ type: "PAYMENT_FAILED" });
            setState(machine.getState());
            throw err;
        }
    }, [customer.id]);

    /**
     * Start payment flow
     */
    const startPayment = useCallback(
        async (params: {
            amount: number;
            currency: string;
            metadata?: Record<string, any>;
            preferredMethod?: "upi" | "card" | "wallet";
            idempotencyKey?: string;
        }) => {
            const machine = machineRef.current!;
            const controller = controllerRef.current!;

            machine.transition({ type: "START_PAYMENT" });
            setState(machine.getState());

            try {
                await controller.startPayment({
                    amount: params.amount,
                    currency: params.currency,
                    customer,
                    metadata: params.metadata,
                    preferredMethod: params.preferredMethod,
                    idempotencyKey: params.idempotencyKey,
                });
            } catch (err) {
                machine.transition({ type: "PAYMENT_FAILED" });
                setState(machine.getState());
                throw err;
            }
        },
        [customer]
    );

    /**
     * Confirm payment (after user action)
     */
    const confirm = useCallback(
        async (confirmationData?: Record<string, any>) => {
            const machine = machineRef.current!;
            const controller = controllerRef.current!;

            machine.transition({ type: "CONFIRM" });
            setState(machine.getState());

            try {
                await controller.confirm(confirmationData);
            } catch (err) {
                machine.transition({ type: "PAYMENT_FAILED" });
                setState(machine.getState());
                throw err;
            }
        },
        []
    );

    /**
     * Reset checkout back to idle
     */
    const reset = useCallback(() => {
        const machine = machineRef.current!;
        machine.reset();
        setState(machine.getState());
        setData(undefined);
    }, []);

    /**
     * Auto-reset when customer changes
     */
    useEffect(() => {
        reset();
    }, [customer.id, reset]);

    return {
        state,
        data,
        init,
        startPayment,
        confirm,
        reset,
    };
}
