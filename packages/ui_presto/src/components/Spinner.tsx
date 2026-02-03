// packages/ui_presto/src/components/Spinner.tsx

import React from "react";

export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps {
    /**
     * Spinner size
     */
    size?: SpinnerSize;

    /**
     * Spinner color
     */
    color?: string;

    /**
     * Optional aria label
     */
    label?: string;
}

/**
 * Spinner
 *
 * Presto base loading indicator
 */
export const Spinner: React.FC<SpinnerProps> = ({
    size = "md",
    color = "#111827",
    label = "Loading",
}) => {
    const dimension = sizeMap[size];

    return (
        <span
            role="status"
            aria-label={label}
            style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            <span
                style={{
                    width: dimension,
                    height: dimension,
                    border: `2px solid ${withOpacity(
                        color,
                        0.3
                    )}`,
                    borderTopColor: color,
                    borderRadius: "50%",
                    animation: "presto-spin 0.8s linear infinite",
                }}
            />
        </span>
    );
};

/**
 * --- Helpers ---
 */

const sizeMap: Record<SpinnerSize, number> = {
    sm: 12,
    md: 16,
    lg: 24,
};

function withOpacity(color: string, opacity: number) {
    // Simple fallback for hex colors
    if (color.startsWith("#")) {
        const r = parseInt(color.slice(1, 3), 16);
        const g = parseInt(color.slice(3, 5), 16);
        const b = parseInt(color.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    }

    return color;
}
