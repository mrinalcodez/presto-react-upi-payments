import {
    BaseAdapter,
    PaymentInitParams,
    PaymentConfirmParams,
    PaymentResult,
} from "../../BaseAdapter";
import {
    WalletHttpClient,
    mapWalletStatus,
} from "./types";

export class PhonePeWalletAdapter implements BaseAdapter {
    constructor(
        private readonly client: WalletHttpClient
    ) { }

    async init(
        params: PaymentInitParams
    ): Promise<PaymentResult> {
        const session = await this.client.createSession({
            paymentIntentId: params.paymentIntentId,
            amount: params.amount,
            currency: params.currency,
            wallet: "PHONEPE",
        });

        return {
            status: "PENDING",
            provider: "phonepe_wallet",
            providerRef: session.referenceId,
            nextAction: {
                type: "REDIRECT",
                payload: {
                    url: session.redirectUrl,
                },
            },
        };
    }

    async confirm(
        params: PaymentConfirmParams
    ): Promise<PaymentResult> {
        const status = await this.client.fetchStatus(
            params.paymentIntentId
        );

        return mapWalletStatus(
            status,
            "phonepe_wallet"
        );
    }

    async poll(
        paymentIntentId: string
    ): Promise<PaymentResult> {
        const status =
            await this.client.fetchStatus(
                paymentIntentId
            );

        return mapWalletStatus(
            status,
            "phonepe_wallet"
        );
    }
}
