// apps/backend/src/api/merchant.controller.ts

import { Request, Response, NextFunction } from "express";
import { MerchantConfigService } from "../services/MerchantConfigService";

/**
 * MerchantController
 *
 * Exposes merchant-level configuration
 * consumed by the React SDK.
 *
 * No payment logic should live here.
 */
export class MerchantController {
    constructor(
        private readonly merchantService: MerchantConfigService
    ) { }

    /**
     * GET /merchant/config
     *
     * Returns enabled payment methods, providers,
     * and feature flags for the merchant.
     */
    getConfig = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            // merchantId typically comes from auth / API key
            const merchantId =
                (req as any).merchantId ||
                req.headers["x-merchant-id"];

            if (!merchantId) {
                return res.status(401).json({
                    code: "UNAUTHORIZED",
                    message: "Merchant not authenticated",
                });
            }

            const config =
                await this.merchantService.getConfig(
                    String(merchantId)
                );

            res.status(200).json(config);
        } catch (err) {
            next(err);
        }
    };
}
