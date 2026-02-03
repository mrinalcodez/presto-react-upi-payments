import { Request, Response, NextFunction } from "express";
import { PaymentService } from "../services/PaymentService";

/**
 * PaymentsController
 *
 * Handles payment lifecycle APIs:
 * - create payment intent
 * - confirm / poll payment
 *
 * No adapter logic should live here.
 */
export class PaymentsController {
    constructor(
        private readonly paymentService: PaymentService
    ) { }

    /**
     * POST /payments
     *
     * Create a new payment intent
     */
    createPayment = async (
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

            const {
                amount,
                currency,
                customer,
                metadata,
                preferredMethod,
            } = req.body;

            const idempotencyKey =
                req.headers["idempotency-key"] as string | undefined;

            const paymentIntent =
                await this.paymentService.createPayment({
                    merchantId: String(merchantId),
                    amount,
                    currency,
                    customer,
                    metadata,
                    preferredMethod,
                    idempotencyKey,
                });

            res.status(201).json(paymentIntent);
        } catch (err) {
            next(err);
        }
    };

    /**
     * POST /payments/:paymentIntentId/confirm
     *
     * Confirm or poll a payment intent
     */
    confirmPayment = async (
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

            // ✅ Explicitly coerce to string (fixes TS error)
            const paymentIntentId = String(req.params.paymentIntentId);

            const { confirmationData } = req.body;

            const idempotencyKey =
                req.headers["idempotency-key"] as string | undefined;

            const result =
                await this.paymentService.confirmPayment({
                    merchantId: String(merchantId),
                    paymentIntentId,
                    confirmationData,
                    idempotencyKey,
                });

            res.status(200).json(result);
        } catch (err) {
            next(err);
        }
    };

    /**
     * GET /payments/:paymentIntentId
     *
     * Fetch / poll payment intent status
     */
    getPayment = async (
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

            // ✅ Explicitly coerce to string (fixes TS error)
            const paymentIntentId = String(req.params.paymentIntentId);

            const payment =
                await this.paymentService.getPayment(
                    String(merchantId),
                    paymentIntentId
                );

            res.status(200).json(payment);
        } catch (err) {
            next(err);
        }
    };
}
