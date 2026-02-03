// packages/tokenization/src/crypto/encrypt.ts

export interface EncryptResult {
    ciphertext: string;
    iv: string;
}

export async function encrypt(
    payload: Record<string, any>,
    base64Key: string
): Promise<EncryptResult> {
    if (!crypto?.subtle) {
        throw new Error(
            "Web Crypto API is not available"
        );
    }

    const key = await importKey(base64Key);

    const iv = crypto.getRandomValues(
        new Uint8Array(12) // 96-bit IV for AES-GCM
    );

    const encodedPayload = new TextEncoder().encode(
        JSON.stringify(payload)
    );

    const encrypted = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        encodedPayload
    );

    return {
        ciphertext: arrayBufferToBase64(encrypted),
        iv: arrayBufferToBase64(iv.buffer), // ✅ FIX
    };
}

async function importKey(
    base64Key: string
): Promise<CryptoKey> {
    const rawKey = base64ToArrayBuffer(base64Key);

    return crypto.subtle.importKey(
        "raw",
        rawKey,
        { name: "AES-GCM" },
        false,
        ["encrypt"]
    );
}

function arrayBufferToBase64(
    buffer: ArrayBuffer
): string {
    const bytes = new Uint8Array(buffer);
    let binary = "";

    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }

    return btoa(binary);
}

function base64ToArrayBuffer(
    base64: string
): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }

    return bytes.buffer;
}
