import { PrismaClient, PaymentMethod } from "@prisma/client";

export interface CreateTokenInput {
    merchantId: string;
    customerId: string;
    method: PaymentMethod; // ← Prisma enum
    provider: string;
    tokenRef: string;      // ← matches schema
    last4?: string;
    label?: string;
    isDefault?: boolean;
}

export class TokenService {
    private prisma = new PrismaClient();

    /* ------------------------------------------------------------------ */
    /* FETCH TOKENS                                                        */
    /* ------------------------------------------------------------------ */

    async getTokens(
        merchantId: string,
        customerId: string
    ) {
        const tokens =
            await this.prisma.token.findMany({
                where: {
                    merchantId,
                    customerId,
                },
                orderBy: {
                    createdAt: "desc",
                },
            });

        return tokens.map((t) => ({
            id: t.id,
            method: t.method,
            provider: t.provider,
            last4: t.last4,
            label: t.label,
            isDefault: t.isDefault,
            createdAt: t.createdAt,
        }));
    }

    /* ------------------------------------------------------------------ */
    /* CREATE TOKEN                                                        */
    /* ------------------------------------------------------------------ */

    async createToken(input: CreateTokenInput) {
        // Prevent duplicate token for same provider + ref
        const existing =
            await this.prisma.token.findFirst({
                where: {
                    merchantId: input.merchantId,
                    customerId: input.customerId,
                    provider: input.provider,
                    tokenRef: input.tokenRef,
                },
            });

        if (existing) {
            return existing;
        }

        const token =
            await this.prisma.token.create({
                data: {
                    merchantId: input.merchantId,
                    customerId: input.customerId,
                    method: input.method,
                    provider: input.provider,
                    tokenRef: input.tokenRef,
                    last4: input.last4,
                    label: input.label,
                    isDefault: input.isDefault ?? false,
                },
            });

        return {
            id: token.id,
            method: token.method,
            provider: token.provider,
            last4: token.last4,
            label: token.label,
            isDefault: token.isDefault,
            createdAt: token.createdAt,
        };
    }

    /* ------------------------------------------------------------------ */
    /* REVOKE TOKEN                                                        */
    /* ------------------------------------------------------------------ */

    async revokeToken(
        merchantId: string,
        tokenId: string
    ) {
        const token =
            await this.prisma.token.deleteMany({
                where: {
                    id: tokenId,
                    merchantId,
                },
            });

        if (token.count === 0) {
            throw new Error("Token not found");
        }

        return { success: true };
    }
}
