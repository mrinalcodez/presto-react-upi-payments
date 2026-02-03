// packages/react-sdk/src/api/fetchTokens.ts

import { ApiClient } from "./httpClient";
import { SDKError } from "../utils/SDKError";
import {
    FetchTokensParams,
    FetchTokensResponse,
    NormalizedToken,
} from "../types/Payment";

let tokenCache:
    | {
        customerId: string;
        tokens: NormalizedToken[];
        fetchedAt: number;
    }
    | null = null;

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Fetch tokenized payment methods for a customer
 * Never throws hard errors – checkout should still work without tokens
 */
export async function fetchTokens(
    params: FetchTokensParams
): Promise<NormalizedToken[]> {
    const { customerId, forceRefresh } = params;

    if (!customerId) {
        throw new SDKError({
            code: "INVALID_CUSTOMER",
            message: "customerId is required to fetch tokens",
            retryable: false,
        });
    }

    // Return cached tokens if valid
    if (
        !forceRefresh &&
        tokenCache &&
        tokenCache.customerId === customerId &&
        Date.now() - tokenCache.fetchedAt < CACHE_TTL_MS
    ) {
        return tokenCache.tokens;
    }

    try {
        const response = await ApiClient.get<FetchTokensResponse>(
            `/customers/${customerId}/tokens`
        );

        const normalized = normalizeTokens(response.tokens);

        tokenCache = {
            customerId,
            tokens: normalized,
            fetchedAt: Date.now(),
        };

        return normalized;
    } catch (err: any) {
        // Tokens are optional — never break checkout
        if (tokenCache) {
            return tokenCache.tokens;
        }

        return [];
    }
}

/**
 * Normalize backend token response into SDK-friendly format
 */
function normalizeTokens(
    tokens: FetchTokensResponse["tokens"]
): NormalizedToken[] {
    return tokens.map((token) => ({
        tokenId: token.tokenId,
        method: token.method,
        provider: token.provider,
        label: token.label,
        last4: token.last4,
        isDefault: token.isDefault ?? false,
    }));
}
