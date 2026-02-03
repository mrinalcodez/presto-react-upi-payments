// packages/react-sdk/src/security/EphemeralKey.ts

import { ApiClient } from "../api/httpClient";

/**
 * Shape of ephemeral key returned by backend
 */
export interface EphemeralKeyResponse {
    key: string;
    expiresAt: number; // epoch ms
}

/**
 * EphemeralKey
 *
 * - Short-lived auth token
 * - Used for sensitive SDK operations
 * - Never persisted
 */
export class EphemeralKey {
    private static cached:
        | {
            key: string;
            expiresAt: number;
        }
        | null = null;

    /**
     * Get a valid ephemeral key
     */
    static async get(): Promise<string> {
        if (
            EphemeralKey.cached &&
            EphemeralKey.cached.expiresAt > Date.now()
        ) {
            return EphemeralKey.cached.key;
        }

        const response =
            await ApiClient.post<EphemeralKeyResponse>(
                "/auth/ephemeral-key"
            );

        EphemeralKey.cached = {
            key: response.key,
            expiresAt: response.expiresAt,
        };

        return response.key;
    }

    /**
     * Clear cached key (on logout / customer change)
     */
    static clear() {
        EphemeralKey.cached = null;
    }
}
