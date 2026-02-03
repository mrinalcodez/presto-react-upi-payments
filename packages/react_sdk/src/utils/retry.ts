// packages/react-sdk/src/utils/retry.ts

export interface RetryOptions {
    /**
     * Maximum number of attempts (default: 3)
     */
    retries?: number;

    /**
     * Initial delay in ms (default: 300)
     */
    initialDelayMs?: number;

    /**
     * Max delay cap in ms (default: 3000)
     */
    maxDelayMs?: number;

    /**
     * Backoff multiplier (default: 2)
     */
    factor?: number;

    /**
     * Add random jitter to delays (default: true)
     */
    jitter?: boolean;

    /**
     * Decide whether an error is retryable
     */
    shouldRetry?: (error: any, attempt: number) => boolean;
}

/**
 * Retry an async operation with exponential backoff
 */
export async function retry<T>(
    fn: () => Promise<T>,
    options: RetryOptions = {}
): Promise<T> {
    const {
        retries = 3,
        initialDelayMs = 300,
        maxDelayMs = 3000,
        factor = 2,
        jitter = true,
        shouldRetry = () => true,
    } = options;

    let attempt = 0;
    let lastError: any;

    while (attempt <= retries) {
        try {
            return await fn();
        } catch (err) {
            lastError = err;

            if (
                attempt >= retries ||
                !shouldRetry(err, attempt)
            ) {
                break;
            }

            const delay = computeDelay(
                attempt,
                initialDelayMs,
                maxDelayMs,
                factor,
                jitter
            );

            await sleep(delay);
            attempt++;
        }
    }

    throw lastError;
}

/**
 * Compute exponential backoff delay
 */
function computeDelay(
    attempt: number,
    initial: number,
    max: number,
    factor: number,
    jitter: boolean
): number {
    let delay = Math.min(
        initial * Math.pow(factor, attempt),
        max
    );

    if (jitter) {
        delay = delay * (0.5 + Math.random() * 0.5);
    }

    return Math.floor(delay);
}

/**
 * Promise-based sleep
 */
function sleep(ms: number): Promise<void> {
    return new Promise((resolve) =>
        setTimeout(resolve, ms)
    );
}
