// packages/tokenization/src/client/TokenClient.ts

import { TokenCache } from "./TokenCache";

/**
 * Tokenization request params
 * NOTE: raw card data should ONLY come from
 * secure iframes / hosted fields
 */
export interface TokenizeParams {
    customerId: string;

    /**
     * Instrument type
     * eg: card | upi | wallet
     */
    type: "card" | "upi" | "wallet";

    /**
     * Device fingerprint (optional but recommended)
     */
    fingerprint?: string;

    /**
     * Tokenization payload
     * (already secured / encrypted)
     */
    payload: Record<string, any>;
}

/**
 * Tokenization response
 */
export interface TokenizeResponse {
    tokenId: string;
    expiresAt?: number;
    last4?: string;
    label?: string;
}

/**
 * Low-level HTTP client interface
 * (implemented by SDK / host app)
 */
export interface TokenClientTransport {
    post<T = any>(
        url: string,
        body: any,
        headers?: Record<string, string>
    ): Promise<T>;
}

/**
 * TokenClient
 *
 * Responsibilities:
 * - Tokenize payment instruments
 * - Cache tokens safely
 * - Never persist sensitive data
 * - Remain backend-authoritative
 */
export class TokenClient {
    private cache: TokenCache<TokenizeResponse>;

    constructor(
        private readonly transport: TokenClientTransport,
        cache?: TokenCache<TokenizeResponse>
    ) {
        this.cache = cache ?? new TokenCache();
    }

    /**
     * Tokenize a payment instrument
     */
    async tokenize(
        params: TokenizeParams
    ): Promise<TokenizeResponse> {
        const cached = this.cache.get({
            customerId: params.customerId,
            type: params.type,
            fingerprint: params.fingerprint,
        });

        if (cached) {
            return cached;
        }

        const response =
            await this.transport.post<TokenizeResponse>(
                "/tokenize",
                {
                    customerId: params.customerId,
                    type: params.type,
                    payload: params.payload,
                    fingerprint: params.fingerprint,
                }
            );

        // Cache token if expiry is provided
        this.cache.set({
            customerId: params.customerId,
            type: params.type,
            fingerprint: params.fingerprint,
            token: response,
            ttlMs: response.expiresAt
                ? response.expiresAt - Date.now()
                : undefined,
        });

        return response;
    }

    /**
     * Clear all cached tokens
     * (call on logout / customer change)
     */
    clearCache() {
        this.cache.clear();
    }
}
