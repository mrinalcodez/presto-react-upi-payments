// packages/ui_presto/src/theme/defaultTheme.ts

/**
 * Presto Default Theme
 *
 * Design tokens used across UI components.
 * Merchants can override any subset safely.
 */

export interface PrestoTheme {
    colors: {
        primary: string;
        primaryText: string;

        secondary: string;
        secondaryText: string;

        background: string;
        surface: string;

        border: string;

        text: {
            primary: string;
            secondary: string;
            muted: string;
            inverse: string;
            error: string;
            success: string;
        };
    };

    typography: {
        fontFamily: string;

        sizes: {
            xs: number;
            sm: number;
            md: number;
            lg: number;
            xl: number;
        };

        weights: {
            regular: number;
            medium: number;
            semibold: number;
            bold: number;
        };
    };

    spacing: {
        xs: number;
        sm: number;
        md: number;
        lg: number;
        xl: number;
    };

    radii: {
        sm: number;
        md: number;
        lg: number;
        pill: number;
    };

    shadows: {
        sm: string;
        md: string;
        lg: string;
    };
}

/**
 * Default Presto theme
 */
export const defaultTheme: PrestoTheme = {
    colors: {
        primary: "#111827",
        primaryText: "#FFFFFF",

        secondary: "#F3F4F6",
        secondaryText: "#111827",

        background: "#FFFFFF",
        surface: "#F9FAFB",

        border: "#E5E7EB",

        text: {
            primary: "#111827",
            secondary: "#4B5563",
            muted: "#9CA3AF",
            inverse: "#FFFFFF",
            error: "#DC2626",
            success: "#16A34A",
        },
    },

    typography: {
        fontFamily:
            "-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif",

        sizes: {
            xs: 11,
            sm: 12,
            md: 14,
            lg: 16,
            xl: 18,
        },

        weights: {
            regular: 400,
            medium: 500,
            semibold: 600,
            bold: 700,
        },
    },

    spacing: {
        xs: 4,
        sm: 8,
        md: 12,
        lg: 16,
        xl: 24,
    },

    radii: {
        sm: 6,
        md: 10,
        lg: 14,
        pill: 999,
    },

    shadows: {
        sm: "0 1px 2px rgba(0,0,0,0.06)",
        md: "0 4px 12px rgba(0,0,0,0.12)",
        lg: "0 10px 30px rgba(0,0,0,0.2)",
    },
};
