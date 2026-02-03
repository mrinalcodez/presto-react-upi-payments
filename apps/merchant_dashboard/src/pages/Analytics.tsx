import React, { useEffect, useState } from "react";
import { fetchMerchantAnalytics } from "../api/merchant";

interface AnalyticsData {
    totalPayments: number;
    successfulPayments: number;
    failedPayments: number;
    totalVolume: number;
}

const DEFAULT_ANALYTICS: AnalyticsData = {
    totalPayments: 0,
    successfulPayments: 0,
    failedPayments: 0,
    totalVolume: 0,
};

/**
 * Analytics Page
 *
 * Displays high-level payment metrics for a merchant.
 * This page must never block or crash the dashboard.
 */
const Analytics: React.FC = () => {
    const merchantId =
        localStorage.getItem("merchantId") || "demo-merchant";

    const [data, setData] =
        useState<AnalyticsData>(DEFAULT_ANALYTICS);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;

        async function loadAnalytics() {
            try {
                setLoading(true);
                const result =
                    await fetchMerchantAnalytics(merchantId);

                /**
                 * Backend may not yet return real analytics.
                 * Merge safely with defaults.
                 */
                if (mounted) {
                    setData({
                        ...DEFAULT_ANALYTICS,
                        ...result,
                    });
                }
            } catch (err) {
                if (mounted) {
                    setError(
                        "Unable to load analytics. Showing defaults."
                    );
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        }

        loadAnalytics();

        return () => {
            mounted = false;
        };
    }, [merchantId]);

    return (
        <div style={{ padding: 24 }}>
            <h2 style={{ marginBottom: 16 }}>
                Analytics
            </h2>

            {loading && <p>Loading analytics…</p>}

            {!loading && error && (
                <p style={{ color: "#b91c1c" }}>
                    {error}
                </p>
            )}

            {!loading && (
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(200px, 1fr))",
                        gap: 16,
                        marginTop: 16,
                    }}
                >
                    <MetricCard
                        label="Total Payments"
                        value={data.totalPayments}
                    />

                    <MetricCard
                        label="Successful Payments"
                        value={data.successfulPayments}
                    />

                    <MetricCard
                        label="Failed Payments"
                        value={data.failedPayments}
                    />

                    <MetricCard
                        label="Total Volume"
                        value={`₹ ${data.totalVolume.toLocaleString()}`}
                    />
                </div>
            )}
        </div>
    );
};

export default Analytics;

/* ------------------------------------------------------------------ */
/* INTERNAL COMPONENTS                                                 */
/* ------------------------------------------------------------------ */

interface MetricCardProps {
    label: string;
    value: string | number;
}

const MetricCard: React.FC<MetricCardProps> = ({
    label,
    value,
}) => {
    return (
        <div
            style={{
                border: "1px solid #e5e7eb",
                borderRadius: 8,
                padding: 16,
                backgroundColor: "#ffffff",
            }}
        >
            <p
                style={{
                    margin: 0,
                    fontSize: 13,
                    color: "#6b7280",
                }}
            >
                {label}
            </p>

            <p
                style={{
                    marginTop: 8,
                    fontSize: 24,
                    fontWeight: 600,
                }}
            >
                {value}
            </p>
        </div>
    );
};
