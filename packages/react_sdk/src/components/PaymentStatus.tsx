// packages/react-sdk/src/components/PaymentStatus.tsx

import React from "react";

export type PaymentStatusType =
    | "IDLE"
    | "PROCESSING"
    | "PENDING"
    | "SUCCESS"
    | "FAILED";

export interface PaymentStatusProps {
    status: PaymentStatusType;

    /**
     * Optional descriptive message
     */
    message?: string;

    /**
     * Error details (for FAILED state)
     */
    error?: {
        code?: string;
        message?: string;
        retryable?: boolean;
    };

    /**
     * Callbacks
     */
    onRetry?: () => void;
    onClose?: () => void;
}

/**
 * Pure presentational component
 */
export const PaymentStatus: React.FC<PaymentStatusProps> = ({
    status,
    message,
    error,
    onRetry,
    onClose,
}) => {
    switch (status) {
        case "PROCESSING":
            return (
                <StatusContainer>
                    <Spinner />
                    <StatusTitle>Processing payment</StatusTitle>
                    <StatusMessage>
                        {message ?? "Please wait, this won’t take long"}
                    </StatusMessage>
                </StatusContainer>
            );

        case "PENDING":
            return (
                <StatusContainer>
                    <Spinner />
                    <StatusTitle>Payment pending</StatusTitle>
                    <StatusMessage>
                        {message ??
                            "Approve the payment in your UPI app to continue"}
                    </StatusMessage>
                </StatusContainer>
            );

        case "SUCCESS":
            return (
                <StatusContainer>
                    <SuccessIcon />
                    <StatusTitle>Payment successful</StatusTitle>
                    <StatusMessage>
                        {message ?? "You’re all set 🎉"}
                    </StatusMessage>

                    {onClose && (
                        <PrimaryButton onClick={onClose}>
                            Done
                        </PrimaryButton>
                    )}
                </StatusContainer>
            );

        case "FAILED":
            return (
                <StatusContainer>
                    <ErrorIcon />
                    <StatusTitle>Payment failed</StatusTitle>
                    <StatusMessage>
                        {error?.message ??
                            message ??
                            "Something went wrong. Please try again."}
                    </StatusMessage>

                    {error?.retryable && onRetry && (
                        <PrimaryButton onClick={onRetry}>
                            Retry
                        </PrimaryButton>
                    )}

                    {onClose && (
                        <SecondaryButton onClick={onClose}>
                            Cancel
                        </SecondaryButton>
                    )}
                </StatusContainer>
            );

        case "IDLE":
        default:
            return null;
    }
};

/**
 * --- Minimal UI primitives ---
 * Replace with Presto components in ui-presto package
 */

const StatusContainer: React.FC<{
    children: React.ReactNode;
}> = ({ children }) => (
    <div
        style={{
            padding: 24,
            textAlign: "center",
        }}
    >
        {children}
    </div>
);

const StatusTitle: React.FC<{
    children: React.ReactNode;
}> = ({ children }) => (
    <h3 style={{ marginTop: 16 }}>{children}</h3>
);

const StatusMessage: React.FC<{
    children: React.ReactNode;
}> = ({ children }) => (
    <p style={{ marginTop: 8, opacity: 0.8 }}>
        {children}
    </p>
);

const PrimaryButton: React.FC<
    React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ children, ...props }) => (
    <button
        {...props}
        style={{
            marginTop: 20,
            padding: "10px 16px",
            background: "#111827",
            color: "#fff",
            borderRadius: 8,
            border: "none",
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
            marginTop: 12,
            padding: "10px 16px",
            background: "transparent",
            color: "#111827",
            borderRadius: 8,
            border: "1px solid #E5E7EB",
            cursor: "pointer",
        }}
    >
        {children}
    </button>
);

const Spinner = () => (
    <div
        style={{
            width: 32,
            height: 32,
            margin: "0 auto",
            border: "3px solid #E5E7EB",
            borderTopColor: "#111827",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
        }}
    />
);

const SuccessIcon = () => (
    <div style={{ fontSize: 32 }}>✅</div>
);

const ErrorIcon = () => (
    <div style={{ fontSize: 32 }}>❌</div>
);
