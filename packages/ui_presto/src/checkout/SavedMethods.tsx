// packages/ui_presto/src/checkout/SavedMethods.tsx

import React from "react";

/**
 * Supported payment methods
 */
export type PaymentMethod = "card" | "upi" | "wallet";

/**
 * Saved (tokenized) payment method
 */
export interface SavedMethod {
    tokenId: string;
    method: PaymentMethod;

    /**
     * Display label
     * eg: "HDFC Visa", "GPay UPI"
     */
    label: string;

    /**
     * Masked identifier
     * eg: •••• 4242, user@****bank
     */
    masked?: string;

    /**
     * Provider / network
     */
    provider?: string;

    /**
     * Whether this is default
     */
    isDefault?: boolean;

    /**
     * Whether token is usable
     */
    disabled?: boolean;
}

export interface SavedMethodsProps {
    /**
     * List of saved methods
     */
    methods: SavedMethod[];

    /**
     * Selected token id
     */
    selectedTokenId?: string;

    /**
     * Called when user selects a saved method
     */
    onSelect: (tokenId: string) => void;

    /**
     * Optional CTA to add a new method
     */
    onAddNew?: () => void;
}

/**
 * SavedMethods
 *
 * Presto UI component for rendering 1-click payment methods
 */
export const SavedMethods: React.FC<
    SavedMethodsProps
> = ({
    methods,
    selectedTokenId,
    onSelect,
    onAddNew,
}) => {
        if (!methods.length) {
            return null;
        }

        return (
            <div style={containerStyle}>
                <h4 style={titleStyle}>Saved methods</h4>

                <div style={listStyle}>
                    {methods.map((m) => (
                        <SavedMethodRow
                            key={m.tokenId}
                            method={m}
                            selected={selectedTokenId === m.tokenId}
                            onSelect={onSelect}
                        />
                    ))}
                </div>

                {onAddNew && (
                    <AddNewButton onClick={onAddNew}>
                        + Add new payment method
                    </AddNewButton>
                )}
            </div>
        );
    };

/**
 * Individual row
 */

interface SavedMethodRowProps {
    method: SavedMethod;
    selected: boolean;
    onSelect: (tokenId: string) => void;
}

const SavedMethodRow: React.FC<SavedMethodRowProps> =
    ({ method, selected, onSelect }) => {
        const disabled = method.disabled;

        return (
            <div
                onClick={() =>
                    !disabled && onSelect(method.tokenId)
                }
                style={{
                    ...rowStyle,
                    ...(selected ? selectedStyle : {}),
                    ...(disabled ? disabledStyle : {}),
                }}
            >
                <div style={iconStyle}>
                    {getMethodIcon(method.method)}
                </div>

                <div style={{ flex: 1 }}>
                    <div style={labelStyle}>
                        {method.label}
                        {method.isDefault && (
                            <DefaultBadge />
                        )}
                    </div>

                    {method.masked && (
                        <div style={maskedStyle}>
                            {method.masked}
                        </div>
                    )}
                </div>

                {selected && <CheckIcon />}
            </div>
        );
    };

/**
 * --- UI primitives ---
 */

const containerStyle: React.CSSProperties = {
    marginBottom: 16,
};

const titleStyle: React.CSSProperties = {
    fontSize: 14,
    fontWeight: 600,
    marginBottom: 8,
};

const listStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: 8,
};

const rowStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    border: "1px solid #E5E7EB",
    background: "#fff",
    cursor: "pointer",
};

const selectedStyle: React.CSSProperties = {
    borderColor: "#111827",
    background: "#F9FAFB",
};

const disabledStyle: React.CSSProperties = {
    opacity: 0.5,
    cursor: "not-allowed",
};

const iconStyle: React.CSSProperties = {
    width: 36,
    height: 36,
    borderRadius: 18,
    background: "#F3F4F6",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
};

const labelStyle: React.CSSProperties = {
    fontWeight: 500,
    display: "flex",
    alignItems: "center",
    gap: 6,
};

const maskedStyle: React.CSSProperties = {
    fontSize: 12,
    opacity: 0.7,
};

const AddNewButton: React.FC<
    React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ children, ...props }) => (
    <button
        {...props}
        style={{
            marginTop: 8,
            background: "transparent",
            border: "none",
            color: "#2563EB",
            fontSize: 13,
            cursor: "pointer",
            padding: 0,
        }}
    >
        {children}
    </button>
);

const DefaultBadge = () => (
    <span
        style={{
            fontSize: 10,
            padding: "2px 6px",
            borderRadius: 999,
            background: "#E0E7FF",
            color: "#3730A3",
            fontWeight: 500,
        }}
    >
        default
    </span>
);

const CheckIcon = () => (
    <span style={{ fontSize: 16 }}>✔️</span>
);

/**
 * Icons (temporary placeholders)
 */
function getMethodIcon(method: PaymentMethod) {
    switch (method) {
        case "upi":
            return "📲";
        case "card":
            return "💳";
        case "wallet":
            return "👛";
        default:
            return "💰";
    }
}
