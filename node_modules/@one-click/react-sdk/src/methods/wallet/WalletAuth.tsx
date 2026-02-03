// packages/react-sdk/src/methods/wallet/WalletAuth.tsx

import React, { useEffect } from "react";

export interface WalletAuthProps {
    /**
     * Wallet details returned by backend
     */
    wallet: {
        provider: string;
        displayName?: string;

        /**
         * Redirect / deep link URL
         */
        redirectUrl?: string;

        /**
         * Optional QR code (desktop flows)
         */
        qrCodeUrl?: string;
    };

    /**
     * Whether SDK is waiting for wallet confirmation
     */
    pending?: boolean;

    /**
     * User confirms they completed wallet auth
     */
    onConfirm: () => void;

    /**
     * Cancel / fallback
     */
    onCancel?: () => void;
}

/**
 * WalletAuth – UI only
 * Handles wallet redirect / approval UX
 */
export const WalletAuth: React.FC<WalletAuthProps> = ({
    wallet,
    pending,
    onConfirm,
    onCancel,
}) => {
    /**
     * Auto-redirect / deep link (mobile)
     */
    useEffect(() => {
        if (wallet.redirectUrl) {
            window.location.href = wallet.redirectUrl;
        }
    }, [wallet.redirectUrl]);

    return (
        <div style={{ padding: 16, textAlign: "center" }}>
            <WalletIcon />

            <h3 style={{ marginTop: 12 }}>
                Complete payment in{" "}
                {wallet.displayName ?? wallet.provider}
            </h3>

            {wallet.qrCodeUrl && (
                <div style={{ marginTop: 16 }}>
                    <img
                        src={wallet.qrCodeUrl}
                        alt="Scan wallet QR"
                        width={200}
                        height={200}
                    />
                    <p style={{ marginTop: 8, fontSize: 12 }}>
                        Scan this QR in your wallet app
                    </p>
                </div>
            )}

            <div style={{ marginTop: 24 }}>
                <PrimaryButton
                    onClick={onConfirm}
                    disabled={pending}
                >
                    {pending
                        ? "Waiting for confirmation…"
                        : "I’ve completed the payment"}
                </PrimaryButton>

                {onCancel && !pending && (
                    <SecondaryButton onClick={onCancel}>
                        Cancel
                    </SecondaryButton>
                )}
            </div>

            {pending && (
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

const WalletIcon = () => (
    <div style={{ fontSize: 40 }}>👛</div>
);
