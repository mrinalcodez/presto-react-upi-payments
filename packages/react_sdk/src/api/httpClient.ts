// packages/react-sdk/src/api/httpClient.ts

import { EphemeralKey } from "../security/EphemeralKey";
import { SDKError } from "../utils/SDKError";

export interface HttpRequestOptions {
    method?: "GET" | "POST" | "PUT" | "DELETE";
    headers?: Record<string, string>;
    body?: any;
}

/**
 * ApiClient
 *
 * Browser-safe HTTP client for the SDK
 */
export class ApiClient {
    static async request<T>(
        url: string,
        options: HttpRequestOptions
    ): Promise<T> {
        const headers: Record<string, string> = {
            "Content-Type": "application/json",
            ...options.headers,
        };

        // Attach ephemeral key (best-effort)
        try {
            const key = await EphemeralKey.get();
            headers["X-Ephemeral-Key"] = key;
        } catch {
            // Some endpoints may not require it
        }

        const response = await fetch(url, {
            method: options.method ?? "POST",
            headers,
            body:
                options.body !== undefined
                    ? JSON.stringify(options.body)
                    : undefined,
        });

        if (!response.ok) {
            throw await mapHttpError(response);
        }

        return response.json();
    }

    static post<T>(
        url: string,
        body?: any,
        options?: { headers?: Record<string, string> }
    ): Promise<T> {
        return ApiClient.request<T>(url, {
            method: "POST",
            body,
            headers: options?.headers,
        });
    }

    static get<T>(
        url: string,
        options?: { headers?: Record<string, string> }
    ): Promise<T> {
        return ApiClient.request<T>(url, {
            method: "GET",
            headers: options?.headers,
        });
    }
}

/**
 * Normalize HTTP errors into SDKError
 */
async function mapHttpError(
    response: Response
): Promise<SDKError> {
    try {
        const data = await response.json();

        return new SDKError({
            code: data.code || "HTTP_ERROR",
            message: data.message || response.statusText,
            retryable: response.status >= 500,
            status: response.status,
            cause: data,
        });
    } catch {
        return new SDKError({
            code: "NETWORK_ERROR",
            message: response.statusText,
            retryable: true,
            status: response.status,
        });
    }
}
