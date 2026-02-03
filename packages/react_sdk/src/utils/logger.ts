// packages/react-sdk/src/utils/logger.ts

export type LogLevel =
    | "debug"
    | "info"
    | "warn"
    | "error";

export interface LoggerOptions {
    level?: LogLevel;
    enabled?: boolean;
    namespace?: string;
}

const LOG_LEVEL_ORDER: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
};

const isProduction =
    typeof globalThis !== "undefined" &&
    (globalThis as any).__SMART_CHECKOUT_ENV__ ===
    "production";

let globalOptions: Required<LoggerOptions> = {
    level: isProduction ? "warn" : "debug",
    enabled: true,
    namespace: "smart-checkout",
};

export function configureLogger(
    options: Partial<LoggerOptions>
) {
    globalOptions = {
        ...globalOptions,
        ...options,
    };
}

export function createLogger(namespace?: string) {
    return {
        debug: (msg: string, data?: unknown) =>
            log("debug", msg, data, namespace),
        info: (msg: string, data?: unknown) =>
            log("info", msg, data, namespace),
        warn: (msg: string, data?: unknown) =>
            log("warn", msg, data, namespace),
        error: (msg: string, data?: unknown) =>
            log("error", msg, data, namespace),
    };
}

function log(
    level: LogLevel,
    message: string,
    data?: unknown,
    namespace?: string
) {
    if (!globalOptions.enabled) return;

    if (
        LOG_LEVEL_ORDER[level] <
        LOG_LEVEL_ORDER[globalOptions.level]
    ) {
        return;
    }

    const prefix = [
        globalOptions.namespace,
        namespace,
        level.toUpperCase(),
    ]
        .filter(Boolean)
        .join(":");

    const payload = data ? [message, data] : [message];

    switch (level) {
        case "debug":
        case "info":
            console.log(prefix, ...payload);
            break;
        case "warn":
            console.warn(prefix, ...payload);
            break;
        case "error":
            console.error(prefix, ...payload);
            break;
    }
}
