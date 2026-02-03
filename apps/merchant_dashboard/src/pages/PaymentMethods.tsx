import React, { useEffect, useState } from "react";
import {
    fetchMerchantConfig,
    updateMerchantConfig,
    MerchantConfig,
} from "../api/merchant";
import { ToggleCard } from "../components/ToggleCard";

/**
 * PaymentMethods Page
 *
 * Allows merchants to enable / disable
 * supported payment methods.
 */
const PaymentMethods: React.FC = () => {
    const merchantId =
        localStorage.getItem("merchantId") || "demo-merchant";

    const [config, setConfig] =
        useState<MerchantConfig | null>(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /* ------------------------------------------------------------------ */
    /* LOAD CONFIG                                                         */
    /* ------------------------------------------------------------------ */

    useEffect(() => {
        let mounted = true;

        async function loadConfig() {
            try {
                setLoading(true);
                const result =
                    await fetchMerchantConfig(merchantId);

                if (mounted) {
                    setConfig(result);
                }
            } catch (err) {
                if (mounted) {
                    setError(
                        "Failed to load payment methods configuration."
                    );
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        }

        loadConfig();

        return () => {
            mounted = false;
        };
    }, [merchantId]);

    /* ------------------------------------------------------------------ */
    /* UPDATE CONFIG                                                       */
    /* ------------------------------------------------------------------ */

    async function updateMethods(
        nextConfig: MerchantConfig
    ) {
        try {
            setSaving(true);
            setConfig(nextConfig); // optimistic update

            await updateMerchantConfig(
                merchantId,
                nextConfig
            );
        } catch (err) {
            setError(
                "Failed to save changes. Please try again."
            );
        } finally {
            setSaving(false);
        }
    }

    /* ------------------------------------------------------------------ */
    /* RENDER                                                              */
    /* ------------------------------------------------------------------ */

    if (loading) {
        return <p>Loading payment methods…</p>;
    }

    if (!config) {
        return (
            <p style={{ color: "#b91c1c" }}>
                Unable to load configuration.
            </p>
        );
    }

    return (
        <div style={{ padding: 24 }}>
            <h2 style={{ marginBottom: 16 }}>
                Payment Methods
            </h2>

            {error && (
                <p style={{ color: "#b91c1c" }}>
                    {error}
                </p>
            )}

            <div
                style={{
                    display: "grid",
                    gap: 16,
                    maxWidth: 600,
                }}
            >
                {/* CARD PAYMENTS */}
                <ToggleCard
                    title="Card Payments"
                    description="Accept credit and debit cards"
                    enabled={
                        config.methods.card?.enabled ?? false
                    }
                    onToggle={(enabled) =>
                        updateMethods({
                            ...config,
                            methods: {
                                ...config.methods,
                                card: {
                                    ...(config.methods.card ?? {
                                        providers: [],
                                    }),
                                    enabled,
                                },
                            },
                        })
                    }
                >
                    <small>
                        Providers:{" "}
                        {config.methods.card?.providers.join(
                            ", "
                        )}
                    </small>
                </ToggleCard>

                {/* UPI PAYMENTS */}
                <ToggleCard
                    title="UPI Payments"
                    description="Accept UPI intent & QR payments"
                    enabled={
                        config.methods.upi?.enabled ?? false
                    }
                    onToggle={(enabled) =>
                        updateMethods({
                            ...config,
                            methods: {
                                ...config.methods,
                                upi: {
                                    ...(config.methods.upi ?? {
                                        providers: [],
                                    }),
                                    enabled,
                                },
                            },
                        })
                    }
                >
                    <small>
                        Providers:{" "}
                        {config.methods.upi?.providers.join(
                            ", "
                        )}
                    </small>
                </ToggleCard>

                {/* WALLET PAYMENTS */}
                <ToggleCard
                    title="Wallet Payments"
                    description="Accept popular wallets"
                    enabled={
                        config.methods.wallet?.enabled ??
                        false
                    }
                    onToggle={(enabled) =>
                        updateMethods({
                            ...config,
                            methods: {
                                ...config.methods,
                                wallet: {
                                    ...(config.methods.wallet ?? {
                                        providers: [],
                                    }),
                                    enabled,
                                },
                            },
                        })
                    }
                >
                    <small>
                        Providers:{" "}
                        {config.methods.wallet?.providers.join(
                            ", "
                        )}
                    </small>
                </ToggleCard>
            </div>

            {saving && (
                <p style={{ marginTop: 12 }}>
                    Saving changes…
                </p>
            )}
        </div>
    );
};

export default PaymentMethods;
