// packages/react-sdk/src/index.ts

/* =========================
 * Provider
 * ========================= */

export {
    SmartCheckoutProvider,
} from "./provider/SmartCheckoutProvider";

/* =========================
 * Core Components
 * ========================= */

export {
    SmartCheckoutButton,
} from "./components/SmartCheckoutButton";

export {
    PaymentStatus,
} from "./components/PaymentStatus";

/* =========================
 * Hooks
 * ========================= */

export {
    useCheckout,
} from "./checkout/useCheckout";

/* =========================
 * Types (Public)
 * ========================= */

export type {
    CheckoutState,
} from "./checkout/CheckoutMachine";

export type {
    CreatePaymentParams,
    CreatePaymentResponse,
    ConfirmPaymentResponse,
    NormalizedToken,
} from "./types/Payment";

export type {
    NormalizedMerchantConfig,
} from "./types/MerchantConfig";

/* =========================
 * Optional Advanced Exports
 * (for power users)
 * ========================= */

export {
    configureLogger,
} from "./utils/logger";
