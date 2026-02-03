const API_BASE_URL =
    process.env.REACT_APP_API_BASE_URL || "http://localhost:3000";

/* ------------------------------------------------------------------ */
/* TYPES                                                              */
/* ------------------------------------------------------------------ */

export interface MerchantPaymentMethodConfig {
    enabled: boolean;
    providers: string[];
}

export interface MerchantConfig {
    merchantId: string;

    methods: {
        card?: MerchantPaymentMethodConfig;
        upi?: MerchantPaymentMethodConfig;
        wallet?: MerchantPaymentMethodConfig;
    };

    features: {
        saveTokens: boolean;
        oneClickPayment: boolean;
        autoRouting: boolean;
    };
}

/* ------------------------------------------------------------------ */
/* HTTP CLIENT                                                         */
/* ------------------------------------------------------------------ */

async function request<T>(
    path: string,
    options: RequestInit = {}
): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
        headers: {
            "Content-Type": "application/json",
            "x-merchant-id": options.headers
                ? (options.headers as any)["x-merchant-id"]
                : "",
        },
        ...options,
    });

    if (!res.ok) {
        throw new Error(
            `API request failed: ${res.status}`
        );
    }

    return res.json();
}

/* ------------------------------------------------------------------ */
/* API METHODS                                                         */
/* ------------------------------------------------------------------ */

/**
 * Fetch merchant configuration
 */
export async function fetchMerchantConfig(
    merchantId: string
): Promise<MerchantConfig> {
    return request<MerchantConfig>(
        `/merchant/config`,
        {
            method: "GET",
            headers: {
                "x-merchant-id": merchantId,
            },
        }
    );
}

/**
 * Update merchant configuration
 *
 * (Future: enable/disable methods, routing rules, features)
 */
export async function updateMerchantConfig(
    merchantId: string,
    config: Partial<MerchantConfig>
): Promise<MerchantConfig> {
    return request<MerchantConfig>(
        `/merchant/config`,
        {
            method: "PUT",
            headers: {
                "x-merchant-id": merchantId,
            },
            body: JSON.stringify(config),
        }
    );
}

/**
 * Fetch high-level payment analytics
 *
 * (Placeholder for dashboard)
 */
export async function fetchMerchantAnalytics(
    merchantId: string
) {
    return request<any>(
        `/merchant/analytics`,
        {
            method: "GET",
            headers: {
                "x-merchant-id": merchantId,
            },
        }
    );
}
