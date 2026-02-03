// packages/react-sdk/src/provider/SDKContext.ts

import { createContext, useContext } from "react";
import { NormalizedMerchantConfig } from "../types/MerchantConfig";

/**
 * SDK-level configuration injected by SmartCheckoutProvider
 */
export interface SDKContextValue {
    /**
     * Public merchant key
     */
    merchantKey: string;

    /**
     * Customer identity
     */
    customer: {
        id: string;
        phone?: string;
        email?: string;
    };

    /**
     * Merchant-controlled config
     */
    merchantConfig?: NormalizedMerchantConfig;

    /**
     * Theme tokens (Presto-compatible)
     */
    theme?: Record<string, any>;
}

/**
 * Internal React context
 */
export const SDKContext =
    createContext<SDKContextValue | null>(null);

/**
 * Safe context accessor
 */
export function useSDKContext(): SDKContextValue {
    const ctx = useContext(SDKContext);

    if (!ctx) {
        throw new Error(
            "useSDKContext must be used within SmartCheckoutProvider"
        );
    }

    return ctx;
}
