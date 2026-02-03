// apps/backend/src/services/MerchantConfigService.ts

export interface MerchantPaymentMethodConfig {
    enabled: boolean;
    providers: string[];
}

export interface MerchantConfig {
    merchantId: string;

    methods: {
        card?: MerchantPaymentMethodConfig;
        upi?: MerchantPaymentMethodConfig;
        wallet?: MerchantPaymentMethodConfig;
    };

    features: {
        saveTokens: boolean;
        oneClickPayment: boolean;
        autoRouting: boolean;
    };
}

/**
 * MerchantConfigService
 *
 * Responsible for resolving merchant-level
 * payment configuration consumed by the SDK.
 *
 * ⚠️ No payment execution logic should live here.
 */
export class MerchantConfigService {
    constructor(
        // later you can inject prisma / redis / config repo
    ) { }

    /**
     * Returns merchant configuration used by SDK
     *
     * This data is cached aggressively on the client,
     * so keep it stable and backward compatible.
     */
    async getConfig(merchantId: string): Promise<MerchantConfig> {
        /**
         * TODO (future):
         * - Load from DB
         * - Merge with provider availability
         * - Apply country / currency rules
         */

        // 🔹 Temporary static config (safe defaults)
        return {
            merchantId,

            methods: {
                card: {
                    enabled: true,
                    providers: ["stripe", "razorpay", "checkout"],
                },

                upi: {
                    enabled: true,
                    providers: ["gpay", "phonepe", "paytm"],
                },

                wallet: {
                    enabled: false,
                    providers: ["paytm", "phonepe"],
                },
            },

            features: {
                saveTokens: true,
                oneClickPayment: true,
                autoRouting: true,
            },
        };
    }
}
