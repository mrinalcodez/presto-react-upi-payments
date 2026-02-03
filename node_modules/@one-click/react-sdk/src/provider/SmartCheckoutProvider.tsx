// packages/react-sdk/src/provider/SmartCheckoutProvider.tsx

import React, { useEffect, useState } from "react";
import { SDKContext } from "./SDKContext";
import { fetchMerchantConfig } from "../api/fetchMerchantConfig";
import { NormalizedMerchantConfig } from "../types/MerchantConfig";

export interface SmartCheckoutProviderProps {
    /**
     * Public merchant key
     */
    merchantKey: string;

    /**
     * Logged-in customer identity
     */
    customer: {
        id: string;
        phone?: string;
        email?: string;
    };

    /**
     * Optional theme tokens (Presto-compatible)
     */
    theme?: Record<string, any>;

    /**
     * Children (your app)
     */
    children: React.ReactNode;
}

/**
 * SmartCheckoutProvider
 *
 * Bootstraps the SDK and exposes global context
 */
export const SmartCheckoutProvider: React.FC<
    SmartCheckoutProviderProps
> = ({ merchantKey, customer, theme, children }) => {
    const [merchantConfig, setMerchantConfig] =
        useState<NormalizedMerchantConfig>();

    /**
     * Fetch merchant config once on mount / merchant change
     */
    useEffect(() => {
        let mounted = true;

        fetchMerchantConfig()
            .then((config) => {
                if (mounted) {
                    setMerchantConfig(config);
                }
            })
            .catch(() => {
                // Fail silently — checkout can still work
            });

        return () => {
            mounted = false;
        };
    }, [merchantKey]);

    return (
        <SDKContext.Provider
            value={{
                merchantKey,
                customer,
                merchantConfig,
                theme,
            }}
        >
            {children}
        </SDKContext.Provider>
    );
};
