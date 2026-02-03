// packages/react-sdk/src/methods/upi/UPIIntent.tsx

import React, { useEffect } from "react";

export interface UPIIntentProps {
    /**
     * UPI intent / collect details returned by backend
     */
    intent?: {
        intentUrl?: string; // upi://pay?...
        qrCodeUrl?: string; // optional QR image
        vpa?: string;
    };

    /**
     * Called when user indicates they’ve approved payment
     */
    onConfirm: () => void;

    /**
     * Called to retry / fallback
     */
    onCancel?: () => void;

    /**
     * Pending state
     */
    polling?: boolean;
}

/**
 * UPIIntent – UI only
 * Shows approval instructions for UPI payments
 */
export const UPIIntent: React.FC<UPIIntentProps> = ({
    intent,
    onConfirm,
    onCancel,
    polling,
}) => {
    /**
     * Auto-trigger intent deep link (mobile)
     */
    useEffect(() => {
        if (intent?.intentUrl) {
            window.location.href = intent.intentUrl;
        }
    }, [intent?.intentUrl]);

    return (
        <div style={{ padding: 16, textAlign: "center" }}>
            <UPIIcon />

            <h3 style={{ marginTop: 12 }}>
                Approve payment in your UPI app
            </h3>

            {intent?.vpa && (
                <p style={{ marginTop: 8, opacity: 0.8 }}>
                    Request sent to <strong>{intent.vpa}</strong>
                </p>
            )}

            {intent?.qrCodeUrl && (
                <div style={{ marginTop: 16 }}>
                    <img
                        src={intent.qrCodeUrl}
                        alt="Scan UPI QR"
                        width={200}
                        height={200}
                    />
                    <p style={{ marginTop: 8, fontSize: 12 }}>
                        Scan this QR in your UPI app
                    </p>
                </div>
            )}

            <div style={{ marginTop: 24 }}>
                <PrimaryButton
                    onClick={onConfirm}
                    disabled={polling}
                >
                    {polling
                        ? "Waiting for approval…"
                        : "I’ve approved the payment"}
                </PrimaryButton>

                {onCancel && !polling && (
                    <SecondaryButton onClick={onCancel}>
                        Cancel
                    </SecondaryButton>
                )}
            </div>

            {polling && (
                <p style={{ marginTop: 12, fontSize: 12 }}>
                    Do not close this window
                </p>
            )}
        </div>
    );
};

/**
 * --- Minimal UI primitives ---
 * Replace with Presto components
 */

const PrimaryButton: React.FC<
    React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ children, ...props }) => (
    <button
        {...props}
        style={{
            width: "100%",
            padding: "12px",
            background: "#111827",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
        }}
    >
        {children}
    </button>
);

const SecondaryButton: React.FC<
    React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ children, ...props }) => (
    <button
        {...props}
        style={{
            width: "100%",
            marginTop: 8,
            padding: "10px",
            background: "transparent",
            color: "#111827",
            border: "1px solid #E5E7EB",
            borderRadius: 8,
            cursor: "pointer",
        }}
    >
        {children}
    </button>
);

const UPIIcon = () => (
    <div style={{ fontSize: 40 }}>📲</div>
);
