// packages/ui_presto/src/components/Button.tsx

import React from "react";

export type ButtonVariant =
    | "primary"
    | "secondary"
    | "ghost"
    | "danger";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /**
     * Visual style
     */
    variant?: ButtonVariant;

    /**
     * Size
     */
    size?: ButtonSize;

    /**
     * Show loading spinner
     */
    loading?: boolean;

    /**
     * Full width button
     */
    fullWidth?: boolean;
}

/**
 * Button
 *
 * Presto base button component
 */
export const Button: React.FC<ButtonProps> = ({
    variant = "primary",
    size = "md",
    loading = false,
    fullWidth = false,
    disabled,
    children,
    ...props
}) => {
    const isDisabled = disabled || loading;

    return (
        <button
            {...props}
            disabled={isDisabled}
            aria-disabled={isDisabled}
            style={{
                ...baseStyle,
                ...variantStyles[variant],
                ...sizeStyles[size],
                ...(fullWidth ? fullWidthStyle : {}),
                ...(isDisabled ? disabledStyle : {}),
            }}
        >
            {loading ? <Spinner /> : children}
        </button>
    );
};

/**
 * --- Styles ---
 */

const baseStyle: React.CSSProperties = {
    borderRadius: 10,
    border: "none",
    fontWeight: 500,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    transition: "background 0.15s ease",
};

const sizeStyles: Record<ButtonSize, React.CSSProperties> =
{
    sm: {
        height: 32,
        padding: "0 12px",
        fontSize: 12,
    },
    md: {
        height: 40,
        padding: "0 16px",
        fontSize: 14,
    },
    lg: {
        height: 48,
        padding: "0 20px",
        fontSize: 16,
    },
};

const variantStyles: Record<
    ButtonVariant,
    React.CSSProperties
> = {
    primary: {
        background: "#111827",
        color: "#fff",
    },
    secondary: {
        background: "#F3F4F6",
        color: "#111827",
    },
    ghost: {
        background: "transparent",
        color: "#111827",
    },
    danger: {
        background: "#DC2626",
        color: "#fff",
    },
};

const fullWidthStyle: React.CSSProperties = {
    width: "100%",
};

const disabledStyle: React.CSSProperties = {
    opacity: 0.6,
    cursor: "not-allowed",
};

/**
 * Spinner (minimal)
 */
const Spinner = () => (
    <span
        style={{
            width: 16,
            height: 16,
            border: "2px solid rgba(255,255,255,0.4)",
            borderTopColor: "#fff",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
        }}
    />
);
