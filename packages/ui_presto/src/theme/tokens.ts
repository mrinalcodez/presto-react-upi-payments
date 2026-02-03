// packages/ui_presto/src/theme/tokens.ts

/**
 * Presto Design Tokens
 *
 * Low-level constants that should remain
 * stable across themes and versions.
 *
 * These are NOT merchant-overridable.
 */

/* =========================
 * Z-Index
 * ========================= */

export const Z_INDEX = {
    modal: 1000,
    toast: 1100,
    tooltip: 1200,
} as const;

/* =========================
 * Animation Durations (ms)
 * ========================= */

export const ANIMATION_DURATION = {
    fast: 150,
    normal: 250,
    slow: 400,
} as const;

/* =========================
 * Breakpoints (px)
 * ========================= */

export const BREAKPOINTS = {
    sm: 480,
    md: 768,
    lg: 1024,
    xl: 1280,
} as const;

/* =========================
 * Opacity
 * ========================= */

export const OPACITY = {
    disabled: 0.5,
    muted: 0.7,
    overlay: 0.4,
} as const;

/* =========================
 * Focus Ring
 * ========================= */

export const FOCUS_RING = {
    width: 2,
    color: "#2563EB",
    offset: 2,
} as const;

/* =========================
 * Input Defaults
 * ========================= */

export const INPUT = {
    height: 40,
    paddingX: 12,
    borderWidth: 1,
} as const;

/* =========================
 * Button Defaults
 * ========================= */

export const BUTTON = {
    height: {
        sm: 32,
        md: 40,
        lg: 48,
    },
    radius: 10,
} as const;

/* =========================
 * Modal Defaults
 * ========================= */

export const MODAL = {
    maxWidth: 420,
    backdropOpacity: 0.4,
    borderRadius: 12,
} as const;
