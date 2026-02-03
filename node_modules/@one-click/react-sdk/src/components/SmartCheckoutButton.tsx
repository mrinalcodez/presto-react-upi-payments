// packages/react-sdk/src/components/SmartCheckoutButton.tsx

import React, { useEffect, useState } from "react";
import { useCheckout } from "../checkout/useCheckout";
import { PaymentStatus } from "./PaymentStatus";
import { SmartCheckoutModal } from "./SmartCheckoutModal";

export interface SmartCheckoutButtonProps {
    amount: number;
    currency: string;

    customer: {
        id: string;
        phone?: string;
        email?: string;
    };

    metadata?: Record<string, any>;
    preferredMethod?: "upi" | "card" | "wallet";
    idempotencyKey?: string;

    /**
     * UI customization
     */
    label?: string;
    disabled?: boolean;

    /**
     * Callbacks
     */
    onSuccess?: (result: any) => void;
    onFailure?: (result: any) => void;
}

/**
 * Drop-in Smart Checkout button
 */
export const SmartCheckoutButton: React.FC<
    SmartCheckoutButtonProps
> = ({
    amount,
    currency,
    customer,
    metadata,
    preferredMethod,
    idempotencyKey,
    label = "Pay now",
    disabled,
    onSuccess,
    onFailure,
}) => {
        const {
            state,
            data,
            init,
            startPayment,
            confirm,
            reset,
        } = useCheckout({ customer });

        const [open, setOpen] = useState(false);

        /**
         * Init checkout on mount
         */
        useEffect(() => {
            init().catch(() => {
                /* handled via state */
            });
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, []);

        /**
         * Propagate terminal callbacks
         */
        useEffect(() => {
            if (state === "SUCCESS" && data?.result) {
                onSuccess?.(data.result);
            }

            if (state === "FAILED" && data?.result) {
                onFailure?.(data.result);
            }
        }, [state, data, onSuccess, onFailure]);

        /**
         * Button click handler
         */
        const handleClick = async () => {
            setOpen(true);

            await startPayment({
                amount,
                currency,
                metadata,
                preferredMethod,
                idempotencyKey,
            });
        };

        /**
         * Close + reset checkout
         */
        const handleClose = () => {
            setOpen(false);
            reset();
        };

        return (
            <>
                <button
                    onClick={handleClick}
                    disabled={disabled || state !== "READY"}
                    style={buttonStyle}
                >
                    {label}
                </button>

                {open && (
                    <SmartCheckoutModal onClose={handleClose}>
                        {state === "CREATING_PAYMENT" ||
                            state === "CONFIRMING" ? (
                            <PaymentStatus status="PROCESSING" />
                        ) : null}

                        {state === "PENDING" ? (
                            <PaymentStatus status="PENDING" />
                        ) : null}

                        {state === "SUCCESS" ? (
                            <PaymentStatus
                                status="SUCCESS"
                                onClose={handleClose}
                            />
                        ) : null}

                        {state === "FAILED" ? (
                            <PaymentStatus
                                status="FAILED"
                                error={data?.result}
                                onRetry={handleClick}
                                onClose={handleClose}
                            />
                        ) : null}

                        {(state === "AWAITING_METHOD_SELECTION" ||
                            state === "REQUIRES_ACTION") && (
                                <CheckoutBody
                                    data={data}
                                    onConfirm={confirm}
                                />
                            )}
                    </SmartCheckoutModal>
                )}
            </>
        );
    };

/**
 * --- Internal minimal UI ---
 * In real SDK: replace with Presto components
 */

const CheckoutBody: React.FC<{
    data: any;
    onConfirm: (d?: Record<string, any>) => void;
}> = ({ onConfirm }) => {
    return (
        <div style={{ padding: 16 }}>
            <button
                onClick={() => onConfirm()}
                style={buttonStyle}
            >
                Confirm payment
            </button>
        </div>
    );
};

const buttonStyle: React.CSSProperties = {
    padding: "12px 16px",
    background: "#111827",
    color: "#fff",
    borderRadius: 8,
    border: "none",
    cursor: "pointer",
};
