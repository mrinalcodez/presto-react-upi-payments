import React from "react";

interface ToggleCardProps {
    title: string;
    description?: string;
    enabled: boolean;
    disabled?: boolean;
    onToggle: (next: boolean) => void;
    children?: React.ReactNode;
}

/**
 * ToggleCard
 *
 * Generic toggleable card used for:
 * - Payment methods (Card / UPI / Wallet)
 * - Features (Auto-routing, One-click)
 * - Future settings
 */
export const ToggleCard: React.FC<ToggleCardProps> = ({
    title,
    description,
    enabled,
    disabled = false,
    onToggle,
    children,
}) => {
    return (
        <div
            style={{
                border: "1px solid #e5e7eb",
                borderRadius: 8,
                padding: 16,
                backgroundColor: enabled ? "#ffffff" : "#f9fafb",
                opacity: disabled ? 0.6 : 1,
            }}
        >
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                }}
            >
                <div>
                    <h3
                        style={{
                            margin: 0,
                            fontSize: 16,
                            fontWeight: 600,
                        }}
                    >
                        {title}
                    </h3>

                    {description && (
                        <p
                            style={{
                                margin: "4px 0 0",
                                fontSize: 13,
                                color: "#6b7280",
                            }}
                        >
                            {description}
                        </p>
                    )}
                </div>

                <label
                    style={{
                        position: "relative",
                        display: "inline-block",
                        width: 42,
                        height: 24,
                    }}
                >
                    <input
                        type="checkbox"
                        checked={enabled}
                        disabled={disabled}
                        onChange={() =>
                            !disabled && onToggle(!enabled)
                        }
                        style={{ display: "none" }}
                    />

                    <span
                        style={{
                            position: "absolute",
                            cursor: disabled
                                ? "not-allowed"
                                : "pointer",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: enabled
                                ? "#2563eb"
                                : "#d1d5db",
                            borderRadius: 24,
                            transition: "0.2s",
                        }}
                    />

                    <span
                        style={{
                            position: "absolute",
                            left: enabled ? 22 : 2,
                            top: 2,
                            width: 20,
                            height: 20,
                            backgroundColor: "#fff",
                            borderRadius: "50%",
                            transition: "0.2s",
                        }}
                    />
                </label>
            </div>

            {children && (
                <div
                    style={{
                        marginTop: 12,
                        paddingTop: 12,
                        borderTop: "1px solid #e5e7eb",
                    }}
                >
                    {children}
                </div>
            )}
        </div>
    );
};
