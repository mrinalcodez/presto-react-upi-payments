import { Request, Response, NextFunction } from "express";
import { TokenService } from "../services/TokenService";

/**
 * TokensController
 *
 * Exposes tokenized payment methods
 * for a given customer.
 *
 * Tokens are optional — failures must
 * never break checkout.
 */
export class TokensController {
    constructor(
        private readonly tokenService: TokenService
    ) { }

    /**
     * GET /customers/:customerId/tokens
     *
     * Returns saved / tokenized payment methods
     */
    getTokens = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const merchantId =
                (req as any).merchantId ||
                req.headers["x-merchant-id"];

            if (!merchantId) {
                return res.status(401).json({
                    code: "UNAUTHORIZED",
                    message: "Merchant not authenticated",
                });
            }

            // ✅ Explicit coercion fixes TS `string | string[]`
            const customerId = String(req.params.customerId);

            if (!customerId) {
                return res.status(400).json({
                    code: "INVALID_CUSTOMER",
                    message: "customerId is required",
                });
            }

            // ✅ Match TokenService signature
            const tokens =
                await this.tokenService.getTokens(
                    String(merchantId),
                    customerId
                );

            res.status(200).json({
                customerId,
                tokens,
            });
        } catch (err) {
            /**
             * IMPORTANT:
             * Token fetch failures must NOT break checkout
             * Always return an empty list on error
             */
            res.status(200).json({
                customerId: String(req.params.customerId),
                tokens: [],
            });
        }
    };
}
