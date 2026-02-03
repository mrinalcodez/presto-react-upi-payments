// packages/ui_presto/src/theme/ThemeProvider.tsx

import React, {
    createContext,
    useContext,
    useMemo,
} from "react";
import {
    defaultTheme,
    PrestoTheme,
} from "./defaultTheme";

/**
 * Theme context value
 */
export interface ThemeContextValue {
    theme: PrestoTheme;
}

/**
 * Internal theme context
 */
const ThemeContext =
    createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
    /**
     * Theme overrides (partial)
     */
    theme?: Partial<PrestoTheme>;

    /**
     * Children
     */
    children: React.ReactNode;
}

/**
 * ThemeProvider
 *
 * Provides merged Presto theme to UI components
 */
export const ThemeProvider: React.FC<
    ThemeProviderProps
> = ({ theme, children }) => {
    const mergedTheme = useMemo(
        () => mergeThemes(defaultTheme, theme),
        [theme]
    );

    return (
        <ThemeContext.Provider
            value={{ theme: mergedTheme }}
        >
            {children}
        </ThemeContext.Provider>
    );
};

/**
 * Hook to consume theme
 */
export function useTheme(): PrestoTheme {
    const ctx = useContext(ThemeContext);

    if (!ctx) {
        throw new Error(
            "useTheme must be used within ThemeProvider"
        );
    }

    return ctx.theme;
}

/**
 * Deep merge default theme with overrides
 */
function mergeThemes(
    base: PrestoTheme,
    overrides?: Partial<PrestoTheme>
): PrestoTheme {
    if (!overrides) return base;

    return {
        ...base,
        ...overrides,
        colors: {
            ...base.colors,
            ...overrides.colors,
            text: {
                ...base.colors.text,
                ...overrides.colors?.text,
            },
        },
        typography: {
            ...base.typography,
            ...overrides.typography,
            sizes: {
                ...base.typography.sizes,
                ...overrides.typography?.sizes,
            },
            weights: {
                ...base.typography.weights,
                ...overrides.typography?.weights,
            },
        },
        spacing: {
            ...base.spacing,
            ...overrides.spacing,
        },
        radii: {
            ...base.radii,
            ...overrides.radii,
        },
        shadows: {
            ...base.shadows,
            ...overrides.shadows,
        },
    };
}
