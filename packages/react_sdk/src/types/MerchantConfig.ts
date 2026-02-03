export interface MerchantConfig {
    methods: Array<{
        method: "upi" | "card" | "wallet";
        enabled: boolean;
        order?: number;
        providers: Array<{
            name: string;
            enabled: boolean;
        }>;
    }>;

    features?: {
        oneClick?: boolean;
        fallbackRouting?: boolean;
    };
}

export interface NormalizedMerchantConfig {
    methods: Array<{
        method: "upi" | "card" | "wallet";
        providers: Array<{ name: string }>;
        order: number;
    }>;

    features: {
        oneClick: boolean;
        fallbackRouting: boolean;
    };
}
