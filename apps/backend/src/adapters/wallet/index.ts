// apps/backend/src/adapters/wallet/index.ts

// Method-level adapter
export { WalletAdapter } from "./WalletAdapter";

// Provider adapters
export { GPayWalletAdapter } from "./providers/GPayWalletAdapter";
export { PhonePeWalletAdapter } from "./providers/PhonePeWalletAdapter";
export { PaytmWalletAdapter } from "./providers/PaytmWalletAdapter";
