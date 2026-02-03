import React, { useEffect, useState } from "react";
import {
    fetchMerchantConfig,
    updateMerchantConfig,
    MerchantConfig,
} from "../api/merchant";
import { ToggleCard } from "../components/ToggleCard";

/**
 * RoutingRules Page
 *
 * Controls how payments are routed across providers.
 * This page configures intent only — not execution.
 */
const RoutingRules: React.FC = () => {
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
                        "Failed to load routing configuration."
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

    async function updateRouting(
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
                "Failed to save routing rules. Please retry."
            );
        } finally {
            setSaving(false);
        }
    }

    /* ------------------------------------------------------------------ */
    /* RENDER                                                              */
    /* ------------------------------------------------------------------ */

    if (loading) {
        return <p>Loading routing rules…</p>;
    }

    if (!config) {
        return (
            <p style={{ color: "#b91c1c" }}>
                Unable to load routing configuration.
            </p>
        );
    }

    return (
        <div style={{ padding: 24 }}>
            <h2 style={{ marginBottom: 16 }}>
                Routing Rules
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
                {/* AUTO ROUTING */}
                <ToggleCard
                    title="Automatic Routing"
                    description="Automatically route payments to the best available provider"
                    enabled={config.features.autoRouting}
                    onToggle={(enabled) =>
                        updateRouting({
                            ...config,
                            features: {
                                ...config.features,
                                autoRouting: enabled,
                            },
                        })
                    }
                >
                    <small>
                        When enabled, provider health and
                        performance are considered.
                    </small>
                </ToggleCard>

                {/* CARD ROUTING */}
                <ToggleCard
                    title="Card Routing"
                    description="Control which providers handle card payments"
                    enabled={config.methods.card?.enabled ?? false}
                    disabled={config.features.autoRouting}
                    onToggle={(enabled) =>
                        updateRouting({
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
                    <ProviderList
                        providers={
                            config.methods.card?.providers ??
                            []
                        }
                    />
                </ToggleCard>

                {/* UPI ROUTING */}
                <ToggleCard
                    title="UPI Routing"
                    description="Control which providers handle UPI payments"
                    enabled={config.methods.upi?.enabled ?? false}
                    disabled={config.features.autoRouting}
                    onToggle={(enabled) =>
                        updateRouting({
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
                    <ProviderList
                        providers={
                            config.methods.upi?.providers ??
                            []
                        }
                    />
                </ToggleCard>

                {/* WALLET ROUTING */}
                <ToggleCard
                    title="Wallet Routing"
                    description="Control which providers handle wallet payments"
                    enabled={
                        config.methods.wallet?.enabled ??
                        false
                    }
                    disabled={config.features.autoRouting}
                    onToggle={(enabled) =>
                        updateRouting({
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
                    <ProviderList
                        providers={
                            config.methods.wallet?.providers ??
                            []
                        }
                    />
                </ToggleCard>
            </div>

            {saving && (
                <p style={{ marginTop: 12 }}>
                    Saving routing rules…
                </p>
            )}
        </div>
    );
};

export default RoutingRules;

/* ------------------------------------------------------------------ */
/* INTERNAL COMPONENTS                                                 */
/* ------------------------------------------------------------------ */

interface ProviderListProps {
    providers: string[];
}

const ProviderList: React.FC<ProviderListProps> = ({
    providers,
}) => {
    if (!providers.length) {
        return (
            <small style={{ color: "#6b7280" }}>
                No providers configured
            </small>
        );
    }

    return (
        <ul
            style={{
                margin: "8px 0 0",
                paddingLeft: 16,
                fontSize: 13,
            }}
        >
            {providers.map((p) => (
                <li key={p}>{p}</li>
            ))}
        </ul>
    );
};
