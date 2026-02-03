import express, { Request, Response, NextFunction } from "express";
import cors from "cors";

// Controllers
import { PaymentsController } from "./api/payments.controller";
import { TokensController } from "./api/tokens.controller";

// Services
import { PaymentService } from "./services/PaymentService";
import { TokenService } from "./services/TokenService";

// Webhooks
import { PSPWebhookHandler } from "./webhooks/psp.webhook";

export function createApp() {
    const app = express();

    /* ------------------------------------------------------------------ */
    /* MIDDLEWARE                                                          */
    /* ------------------------------------------------------------------ */

    app.use(cors());

    /**
     * JSON body parsing
     * (Webhook route will override this with raw body)
     */
    app.use(express.json({ limit: "1mb" }));

    /**
     * Simple merchant auth placeholder
     * (replace with real auth / API keys later)
     */
    app.use((req: Request, _res: Response, next: NextFunction) => {
        const merchantId = req.headers["x-merchant-id"];
        if (merchantId) {
            (req as any).merchantId = merchantId;
        }
        next();
    });

    /* ------------------------------------------------------------------ */
    /* SERVICES                                                            */
    /* ------------------------------------------------------------------ */

    const paymentService = new PaymentService();
    const tokenService = new TokenService();

    /* ------------------------------------------------------------------ */
    /* CONTROLLERS                                                         */
    /* ------------------------------------------------------------------ */

    const paymentsController =
        new PaymentsController(paymentService);

    const tokensController =
        new TokensController(tokenService);

    const pspWebhookHandler =
        new PSPWebhookHandler();

    /* ------------------------------------------------------------------ */
    /* ROUTES                                                              */
    /* ------------------------------------------------------------------ */

    // Health check
    app.get("/health", (_req, res) => {
        res.json({ status: "ok" });
    });

    /**
     * Payments
     */
    app.post(
        "/payments",
        paymentsController.createPayment
    );

    app.post(
        "/payments/:paymentIntentId/confirm",
        paymentsController.confirmPayment
    );

    app.get(
        "/payments/:paymentIntentId",
        paymentsController.getPayment
    );

    /**
     * Tokens (one-click payments)
     */
    app.get(
        "/customers/:customerId/tokens",
        tokensController.getTokens
    );

    /**
     * PSP Webhooks
     *
     * IMPORTANT:
     * Webhooks need raw body for signature verification
     */
    app.post(
        "/webhooks/psp",
        express.raw({ type: "application/json" }),
        pspWebhookHandler.handle
    );

    /* ------------------------------------------------------------------ */
    /* ERROR HANDLER                                                       */
    /* ------------------------------------------------------------------ */

    app.use(
        (
            err: any,
            _req: Request,
            res: Response,
            _next: NextFunction
        ) => {
            console.error("Unhandled error:", err);

            res.status(500).json({
                code: "INTERNAL_ERROR",
                message: "Something went wrong",
            });
        }
    );

    return app;
}
