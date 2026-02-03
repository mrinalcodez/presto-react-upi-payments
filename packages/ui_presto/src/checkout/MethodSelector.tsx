// packages/ui_presto/src/checkout/MethodSelector.tsx

import React from "react";

/**
 * Supported payment methods
 */
export type PaymentMethod = "upi" | "card" | "wallet";

export interface MethodOption {
    method: PaymentMethod;

    /**
     * Display name
     */
    label: string;

    /**
     * Optional subtitle
     * eg: "Pay using any UPI app"
     */
    description?: string;

    /**
     * Whether method is enabled
     */
    enabled: boolean;

    /**
     * Whether method supports 1-click
     */
    oneClick?: boolean;
}

export interface MethodSelectorProps {
    /**
     * List of methods to show
     */
    methods: MethodOption[];

    /**
     * Currently selected method
     */
    selected?: PaymentMethod;

    /**
     * Method selection callback
     */
    onSelect: (method: PaymentMethod) => void;
}

/**
 * MethodSelector
 *
 * Presto UI component for selecting payment method
 */
export const MethodSelector: React.FC<
    MethodSelectorProps
> = ({ methods, selected, onSelect }) => {
    return (
        <div style={containerStyle}>
            {methods.map((m) => (
                <MethodRow
                    key={m.method}
                    method={m}
                    selected={selected === m.method}
                    onSelect={onSelect}
                />
            ))}
        </div>
    );
};

/**
 * Individual method row
 */

interface MethodRowProps {
    method: MethodOption;
    selected: boolean;
    onSelect: (method: PaymentMethod) => void;
}

const MethodRow: React.FC<MethodRowProps> = ({
    method,
    selected,
    onSelect,
}) => {
    const disabled = !method.enabled;

    return (
        <div
            onClick={() =>
                !disabled && onSelect(method.method)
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
                </div>

                {method.description && (
                    <div style={descriptionStyle}>
                        {method.description}
                    </div>
                )}
            </div>

            {method.oneClick && (
                <OneClickBadge />
            )}
        </div>
    );
};

/**
 * --- UI Primitives ---
 * (Replace with real Presto components later)
 */

const containerStyle: React.CSSProperties = {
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
    cursor: "pointer",
    background: "#fff",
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
};

const descriptionStyle: React.CSSProperties = {
    fontSize: 12,
    opacity: 0.7,
};

const OneClickBadge = () => (
    <span
        style={{
            fontSize: 11,
            padding: "4px 8px",
            borderRadius: 999,
            background: "#DCFCE7",
            color: "#166534",
            fontWeight: 500,
        }}
    >
        1-click
    </span>
);

/**
 * Icons (temporary)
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
