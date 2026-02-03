import {
    PrismaClient,
    PaymentIntentStatus,
    PaymentAttemptStatus,
    PaymentMethod,
} from "@prisma/client";
import crypto from "crypto";

/* =========================
   INPUT TYPES
   ========================= */

export interface CreatePaymentInput {
    merchantId: string;
    amount: number;
    currency: string;
    customer: string;
    metadata?: Record<string, any>;
    preferredMethod?: "card" | "upi" | "wallet";
    idempotencyKey?: string;
}

export interface ConfirmPaymentInput {
    merchantId: string;
    paymentIntentId: string;
    confirmationData?: any;
    idempotencyKey?: string;
}

/* =========================
   SERVICE
   ========================= */

export class PaymentService {
    private prisma = new PrismaClient();

    /* -------------------------------------------------- */
    /* CREATE PAYMENT                                     */
    /* -------------------------------------------------- */

    async createPayment(input: CreatePaymentInput) {
        // 1️⃣ Idempotency check (SAFE VERSION)
        if (input.idempotencyKey) {
            const existing =
                await this.prisma.idempotencyKey.findFirst({
                    where: {
                        merchantId: input.merchantId,
                        key: input.idempotencyKey,
                    },
                });

            if (existing?.response) {
                return existing.response;
            }
        }

        // 2️⃣ Create payment intent
        const intent =
            await this.prisma.paymentIntent.create({
                data: {
                    merchantId: input.merchantId,
                    customerId: input.customer,
                    amount: BigInt(input.amount),
                    currency: input.currency,
                    status: PaymentIntentStatus.CREATED,
                    preferredMethod: input.preferredMethod
                        ? this.mapMethod(input.preferredMethod)
                        : null,
                    metadata: input.metadata ?? {},
                },
            });

        const response = {
            id: intent.id,
            status: intent.status,
            amount: Number(intent.amount),
            currency: intent.currency,
            preferredMethod: intent.preferredMethod,
        };

        // 3️⃣ Persist idempotency record
        if (input.idempotencyKey) {
            await this.prisma.idempotencyKey.create({
                data: {
                    merchantId: input.merchantId,
                    key: input.idempotencyKey,
                    requestHash: this.hash(input),
                    response,
                },
            });
        }

        return response;
    }

    /* -------------------------------------------------- */
    /* CONFIRM PAYMENT                                    */
    /* -------------------------------------------------- */

    async confirmPayment(input: ConfirmPaymentInput) {
        // 1️⃣ Idempotency check (SAFE VERSION)
        if (input.idempotencyKey) {
            const existing =
                await this.prisma.idempotencyKey.findFirst({
                    where: {
                        merchantId: input.merchantId,
                        key: input.idempotencyKey,
                    },
                });

            if (existing?.response) {
                return existing.response;
            }
        }

        // 2️⃣ Load payment intent
        const intent =
            await this.prisma.paymentIntent.findFirst({
                where: {
                    id: input.paymentIntentId,
                    merchantId: input.merchantId,
                },
            });

        if (!intent) {
            throw new Error("Payment intent not found");
        }

        // 3️⃣ Create payment attempt
        const attempt =
            await this.prisma.paymentAttempt.create({
                data: {
                    paymentIntentId: intent.id,
                    method:
                        intent.preferredMethod ??
                        PaymentMethod.CARD,
                    provider: "auto",
                    status: PaymentAttemptStatus.PENDING,
                },
            });

        // 4️⃣ Update intent status
        const updatedIntent =
            await this.prisma.paymentIntent.update({
                where: { id: intent.id },
                data: {
                    status: PaymentIntentStatus.PROCESSING,
                },
            });

        const response = {
            paymentIntentId: updatedIntent.id,
            status: updatedIntent.status,
            attemptId: attempt.id,
        };

        // 5️⃣ Persist idempotency record
        if (input.idempotencyKey) {
            await this.prisma.idempotencyKey.create({
                data: {
                    merchantId: input.merchantId,
                    key: input.idempotencyKey,
                    requestHash: this.hash(input),
                    response,
                },
            });
        }

        return response;
    }

    /* -------------------------------------------------- */
    /* GET PAYMENT                                        */
    /* -------------------------------------------------- */

    async getPayment(
        merchantId: string,
        paymentIntentId: string
    ) {
        const intent =
            await this.prisma.paymentIntent.findFirst({
                where: {
                    id: paymentIntentId,
                    merchantId,
                },
                include: {
                    attempts: true,
                },
            });

        if (!intent) {
            throw new Error("Payment intent not found");
        }

        return {
            id: intent.id,
            status: intent.status,
            amount: Number(intent.amount),
            currency: intent.currency,
            preferredMethod: intent.preferredMethod,
            attempts: intent.attempts.map((a) => ({
                id: a.id,
                status: a.status,
                provider: a.provider,
                errorCode: a.errorCode,
                errorMessage: a.errorMessage,
                createdAt: a.createdAt,
            })),
            createdAt: intent.createdAt,
        };
    }

    /* -------------------------------------------------- */
    /* UTIL                                               */
    /* -------------------------------------------------- */

    private mapMethod(
        method: "card" | "upi" | "wallet"
    ): PaymentMethod {
        switch (method) {
            case "card":
                return PaymentMethod.CARD;
            case "upi":
                return PaymentMethod.UPI;
            case "wallet":
                return PaymentMethod.WALLET;
        }
    }

    private hash(payload: unknown): string {
        return crypto
            .createHash("sha256")
            .update(JSON.stringify(payload))
            .digest("hex");
    }
}
