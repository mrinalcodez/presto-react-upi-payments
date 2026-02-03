// packages/react-sdk/src/methods/card/CardForm.tsx

import React, { useState } from "react";

export interface SavedCard {
    tokenId: string;
    label: string; // e.g. "HDFC Visa"
    last4: string;
    network?: string;
    isDefault?: boolean;
}

export interface CardFormProps {
    /**
     * Saved (tokenized) cards for 1-click
     */
    savedCards?: SavedCard[];

    /**
     * Called when user submits a card payment
     */
    onSubmit: (params: {
        cardToken: string;
    }) => void;

    /**
     * Called when user wants to add a new card
     * Should open secure card collection flow
     */
    onAddNewCard: () => void;

    /**
     * Loading / disabled state
     */
    loading?: boolean;
}

/**
 * CardForm – UI only
 * No raw card data collection here
 */
export const CardForm: React.FC<CardFormProps> = ({
    savedCards = [],
    onSubmit,
    onAddNewCard,
    loading,
}) => {
    const [selectedToken, setSelectedToken] = useState<
        string | null
    >(savedCards.find((c) => c.isDefault)?.tokenId ?? null);

    const handlePay = () => {
        if (!selectedToken) return;
        onSubmit({ cardToken: selectedToken });
    };

    return (
        <div style={{ padding: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Pay with card</h3>

            {savedCards.length > 0 && (
                <SavedCardsList>
                    {savedCards.map((card) => (
                        <SavedCardRow
                            key={card.tokenId}
                            selected={selectedToken === card.tokenId}
                            onClick={() =>
                                setSelectedToken(card.tokenId)
                            }
                        >
                            <input
                                type="radio"
                                checked={selectedToken === card.tokenId}
                                readOnly
                            />
                            <span style={{ marginLeft: 8 }}>
                                {card.label} •••• {card.last4}
                            </span>
                        </SavedCardRow>
                    ))}
                </SavedCardsList>
            )}

            <SecondaryButton onClick={onAddNewCard}>
                + Add new card
            </SecondaryButton>

            <PrimaryButton
                onClick={handlePay}
                disabled={!selectedToken || loading}
            >
                {loading ? "Processing…" : "Pay"}
            </PrimaryButton>
        </div>
    );
};

/**
 * --- Minimal UI primitives ---
 * Replace with Presto UI components
 */

const SavedCardsList: React.FC<{
    children: React.ReactNode;
}> = ({ children }) => (
    <div
        style={{
            border: "1px solid #E5E7EB",
            borderRadius: 8,
            marginBottom: 12,
        }}
    >
        {children}
    </div>
);

const SavedCardRow: React.FC<{
    selected: boolean;
    onClick: () => void;
    children: React.ReactNode;
}> = ({ selected, onClick, children }) => (
    <div
        onClick={onClick}
        style={{
            padding: 12,
            display: "flex",
            alignItems: "center",
            cursor: "pointer",
            background: selected ? "#F9FAFB" : "#fff",
            borderBottom: "1px solid #E5E7EB",
        }}
    >
        {children}
    </div>
);

const PrimaryButton: React.FC<
    React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ children, ...props }) => (
    <button
        {...props}
        style={{
            width: "100%",
            marginTop: 16,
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
            background: "#fff",
            color: "#111827",
            border: "1px dashed #D1D5DB",
            borderRadius: 8,
            cursor: "pointer",
        }}
    >
        {children}
    </button>
);
