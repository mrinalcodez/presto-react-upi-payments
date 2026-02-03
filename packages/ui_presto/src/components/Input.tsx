// packages/ui_presto/src/components/Input.tsx

import React from "react";

export interface InputProps
    extends React.InputHTMLAttributes<HTMLInputElement> {
    /**
     * Input label
     */
    label?: string;

    /**
     * Error message
     */
    error?: string;

    /**
     * Helper text (shown when no error)
     */
    helperText?: string;

    /**
     * Full width input
     */
    fullWidth?: boolean;
}

/**
 * Input
 *
 * Presto base input component
 */
export const Input: React.FC<InputProps> = ({
    label,
    error,
    helperText,
    fullWidth = true,
    id,
    ...props
}) => {
    const inputId =
        id ?? `input-${Math.random().toString(36).slice(2)}`;

    return (
        <div
            style={{
                ...containerStyle,
                ...(fullWidth ? fullWidthStyle : {}),
            }}
        >
            {label && (
                <label
                    htmlFor={inputId}
                    style={labelStyle}
                >
                    {label}
                </label>
            )}

            <input
                {...props}
                id={inputId}
                aria-invalid={Boolean(error)}
                aria-describedby={
                    error || helperText
                        ? `${inputId}-help`
                        : undefined
                }
                style={{
                    ...inputStyle,
                    ...(error ? errorStyle : {}),
                }}
            />

            {(error || helperText) && (
                <div
                    id={`${inputId}-help`}
                    style={{
                        ...helperStyle,
                        ...(error ? errorTextStyle : {}),
                    }}
                >
                    {error ?? helperText}
                </div>
            )}
        </div>
    );
};

/**
 * --- Styles ---
 */

const containerStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: 4,
};

const fullWidthStyle: React.CSSProperties = {
    width: "100%",
};

const labelStyle: React.CSSProperties = {
    fontSize: 13,
    fontWeight: 500,
};

const inputStyle: React.CSSProperties = {
    height: 40,
    padding: "0 12px",
    borderRadius: 10,
    border: "1px solid #D1D5DB",
    fontSize: 14,
    outline: "none",
};

const errorStyle: React.CSSProperties = {
    borderColor: "#DC2626",
};

const helperStyle: React.CSSProperties = {
    fontSize: 12,
    color: "#6B7280",
};

const errorTextStyle: React.CSSProperties = {
    color: "#DC2626",
};
