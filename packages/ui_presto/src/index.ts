// packages/ui_presto/src/index.ts

/* =========================
 * Theme
 * ========================= */

export {
    ThemeProvider,
    useTheme,
} from "./theme/ThemeProvider";

export {
    defaultTheme,
} from "./theme/defaultTheme";

export type {
    PrestoTheme,
} from "./theme/defaultTheme";

export * from "./theme/tokens";

/* =========================
 * Base Components
 * ========================= */

export {
    Button,
} from "./components/Button";

export {
    Input,
} from "./components/Input";

export {
    Modal,
} from "./components/Modal";

export {
    Spinner,
} from "./components/Spinner";

/* =========================
 * Checkout Components
 * ========================= */

export {
    MethodSelector,
} from "./checkout/MethodSelector";

export {
    SavedMethods,
} from "./checkout/SavedMethods";

/* =========================
 * Types (optional re-exports)
 * ========================= */

export type {
    ButtonProps,
} from "./components/Button";

export type {
    InputProps,
} from "./components/Input";
