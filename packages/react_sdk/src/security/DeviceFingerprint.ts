// packages/react-sdk/src/security/DeviceFingerprint.ts

/**
 * DeviceFingerprint
 *
 * Generates a best-effort, privacy-safe device identifier.
 * - No cookies
 * - No PII
 * - No persistent storage (unless available)
 *
 * Used for:
 * - Token binding
 * - Fraud / risk signals
 */
export class DeviceFingerprint {
    private static cached: string | null = null;

    /**
     * Generate or return cached fingerprint
     */
    static async get(): Promise<string> {
        if (DeviceFingerprint.cached) {
            return DeviceFingerprint.cached;
        }

        const components = [
            navigator.userAgent,
            navigator.language,
            screen.width,
            screen.height,
            screen.colorDepth,
            Intl.DateTimeFormat().resolvedOptions().timeZone,
        ].join("|");

        const hash = await hashString(components);

        DeviceFingerprint.cached = hash;
        return hash;
    }
}

/**
 * Hash string using SHA-256
 */
async function hashString(input: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(input);

    const digest = await crypto.subtle.digest(
        "SHA-256",
        data
    );

    return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
}
