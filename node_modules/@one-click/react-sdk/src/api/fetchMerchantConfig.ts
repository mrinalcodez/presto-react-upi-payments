// packages/react-sdk/src/api/fetchMerchantConfig.ts

import { ApiClient } from "./httpClient";
import { SDKError } from "../utils/SDKError";
import {
    MerchantConfig,
    NormalizedMerchantConfig,
} from "../types/MerchantConfig";

const DEFAULT_TTL_MS = 60_000; // 1 minute

let cache:
    | {
        config: NormalizedMerchantConfig;
        expiresAt: number;
    }
    | null = null;

/**
 * Fetch merchant configuration with caching
 */
export async function fetchMerchantConfig(
    forceRefresh = false
): Promise<NormalizedMerchantConfig> {
    if (!forceRefresh && cache && cache.expiresAt > Date.now()) {
        return cache.config;
    }

    try {
        const raw = await ApiClient.get<MerchantConfig>(
            "/merchant/config"
        );

        const normalized = normalizeConfig(raw);

        cache = {
            config: normalized,
            expiresAt: Date.now() + DEFAULT_TTL_MS,
        };

        return normalized;
    } catch (err: any) {
        if (cache) {
            // Fallback to last known config
            return cache.config;
        }

        throw mapToSDKError(err);
    }
}

/**
 * Normalize backend config into SDK-friendly shape
 */
function normalizeConfig(
    config: MerchantConfig
): NormalizedMerchantConfig {
    return {
        methods: config.methods
            .filter((m) => m.enabled)
            .map((m) => ({
                method: m.method,
                providers: m.providers.filter(
                    (p) => p.enabled
                ),
                order: m.order ?? 100,
            }))
            .sort((a, b) => a.order - b.order),

        features: {
            oneClick: config.features?.oneClick ?? true,
            fallbackRouting:
                config.features?.fallbackRouting ?? true,
        },
    };
}

/**
 * Convert backend error → SDKError
 */
function mapToSDKError(err: any): SDKError {
    if (err?.response?.data) {
        const data = err.response.data;

        return new SDKError({
            code: data.code || "MERCHANT_CONFIG_FAILED",
            message:
                data.message ||
                "Unable to fetch merchant config",
            retryable: true,
            cause: err,
        });
    }

    return new SDKError({
        code: "NETWORK_ERROR",
        message: "Unable to reach payment server",
        retryable: true,
        cause: err,
    });
}
