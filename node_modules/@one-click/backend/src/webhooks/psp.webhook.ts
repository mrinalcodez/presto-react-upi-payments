import { Request, Response } from "express";
import {
    PrismaClient,
    PaymentAttemptStatus,
    PaymentIntentStatus,
    PaymentMethod,
} from "@prisma/client";

export class PSPWebhookHandler {
    private prisma = new PrismaClient();

    /**
     * POST /webhooks/psp
     */
    handle = async (req: Request, res: Response) => {
        try {
            // 1️⃣ Verify signature (placeholder)
            if (!this.verifySignature(req)) {
                return res.status(400).json({ message: "Invalid signature" });
            }

            // 2️⃣ Normalize provider payload
            const event = this.normalizeEvent(req.body);

            // 3️⃣ Event-level idempotency
            const existing =
                await this.prisma.webhookEvent.findUnique({
                    where: {
                        provider_eventId: {
                            provider: event.provider,
                            eventId: event.eventId,
                        },
                    },
                });

            if (existing) {
                return res.status(200).json({ received: true });
            }

            // 4️⃣ Persist webhook event
            await this.prisma.webhookEvent.create({
                data: {
                    provider: event.provider,
                    eventId: event.eventId,
                    payload: req.body,
                },
            });

            // 5️⃣ Update payment attempt
            await this.prisma.paymentAttempt.update({
                where: { id: event.attemptId },
                data: {
                    status: event.attemptStatus,
                    errorCode: event.errorCode,
                    errorMessage: event.errorMessage,
                },
            });

            // 6️⃣ Update payment intent
            await this.prisma.paymentIntent.update({
                where: { id: event.paymentIntentId },
                data: {
                    status: event.intentStatus,
                },
            });

            // 7️⃣ Save token (optional, schema-safe)
            if (event.token) {
                await this.prisma.token.create({
                    data: {
                        merchantId: event.token.merchantId,
                        customerId: event.token.customerId,
                        method: event.token.method,
                        provider: event.token.provider,
                        tokenRef: event.token.tokenRef,
                        last4: event.token.last4,
                    },
                });
            }

            return res.status(200).json({ received: true });
        } catch (err) {
            /**
             * ⚠️ Webhooks must ACK 200 even on internal failure
             */
            return res.status(200).json({ received: true });
        }
    };

    /* ------------------------------------------------------------------ */
    /* HELPERS                                                             */
    /* ------------------------------------------------------------------ */

    private verifySignature(_req: Request): boolean {
        // Placeholder (always true in dev)
        return true;
    }

    private normalizeEvent(payload: any): {
        eventId: string;
        provider: string;
        paymentIntentId: string;
        attemptId: string;
        attemptStatus: PaymentAttemptStatus;
        intentStatus: PaymentIntentStatus;
        errorCode?: string;
        errorMessage?: string;
        token?: {
            merchantId: string;
            customerId: string;
            method: PaymentMethod;
            provider: string;
            tokenRef: string;
            last4?: string;
        };
    } {
        const isSuccess = payload.status === "success";
        const isFailed = payload.status === "failed";

        return {
            eventId: payload.id,
            provider: payload.provider ?? "unknown",

            paymentIntentId: payload.metadata?.payment_intent_id,
            attemptId: payload.metadata?.payment_attempt_id,

            attemptStatus: isSuccess
                ? PaymentAttemptStatus.SUCCESS
                : isFailed
                    ? PaymentAttemptStatus.FAILED
                    : PaymentAttemptStatus.PENDING,

            intentStatus: isSuccess
                ? PaymentIntentStatus.SUCCESS
                : isFailed
                    ? PaymentIntentStatus.FAILED
                    : PaymentIntentStatus.PROCESSING,

            errorCode: payload.error_code,
            errorMessage: payload.error_message,

            token: payload.token
                ? {
                    merchantId: payload.metadata?.merchant_id,
                    customerId: payload.metadata?.customer_id,
                    method: this.mapMethod(payload.method),
                    provider: payload.provider,
                    tokenRef: payload.token,
                    last4: payload.card?.last4,
                }
                : undefined,
        };
    }

    private mapMethod(method: string): PaymentMethod {
        switch (method) {
            case "card":
                return PaymentMethod.CARD;
            case "upi":
                return PaymentMethod.UPI;
            case "wallet":
                return PaymentMethod.WALLET;
            default:
                return PaymentMethod.CARD;
        }
    }
}
