// packages/ui_presto/src/components/Modal.tsx

import React, { useEffect } from "react";
import ReactDOM from "react-dom";

export interface ModalProps {
    /**
     * Whether modal is open
     */
    open: boolean;

    /**
     * Called when modal should close
     * (backdrop click / ESC)
     */
    onClose: () => void;

    /**
     * Modal content
     */
    children: React.ReactNode;

    /**
     * Optional title
     */
    title?: string;

    /**
     * Modal width (px or %)
     */
    width?: number | string;

    /**
     * Disable closing on backdrop click
     */
    disableBackdropClose?: boolean;
}

/**
 * Modal
 *
 * Presto base modal component
 */
export const Modal: React.FC<ModalProps> = ({
    open,
    onClose,
    children,
    title,
    width = 420,
    disableBackdropClose = false,
}) => {
    // Close on ESC
    useEffect(() => {
        if (!open) return;

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                onClose();
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () =>
            window.removeEventListener("keydown", onKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    return ReactDOM.createPortal(
        <div style={overlayStyle}>
            <div
                style={backdropStyle}
                onClick={() =>
                    !disableBackdropClose && onClose()
                }
            />

            <div
                role="dialog"
                aria-modal="true"
                style={{
                    ...modalStyle,
                    width,
                }}
            >
                {title && (
                    <div style={headerStyle}>
                        <h3 style={titleStyle}>{title}</h3>
                        <CloseButton onClick={onClose} />
                    </div>
                )}

                <div style={contentStyle}>{children}</div>
            </div>
        </div>,
        getModalRoot()
    );
};

/**
 * --- Helpers ---
 */

function getModalRoot(): HTMLElement {
    let root = document.getElementById(
        "presto-modal-root"
    );

    if (!root) {
        root = document.createElement("div");
        root.id = "presto-modal-root";
        document.body.appendChild(root);
    }

    return root;
}

/**
 * --- Styles ---
 */

const overlayStyle: React.CSSProperties = {
    position: "fixed",
    inset: 0,
    zIndex: 1000,
};

const backdropStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    background: "rgba(0,0,0,0.4)",
};

const modalStyle: React.CSSProperties = {
    position: "relative",
    margin: "10vh auto",
    background: "#fff",
    borderRadius: 12,
    boxShadow:
        "0 10px 30px rgba(0,0,0,0.2)",
    maxHeight: "80vh",
    display: "flex",
    flexDirection: "column",
};

const headerStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 16px 0 16px",
};

const titleStyle: React.CSSProperties = {
    margin: 0,
    fontSize: 16,
    fontWeight: 600,
};

const contentStyle: React.CSSProperties = {
    padding: 16,
    overflowY: "auto",
};

const CloseButton: React.FC<
    React.ButtonHTMLAttributes<HTMLButtonElement>
> = (props) => (
    <button
        {...props}
        aria-label="Close"
        style={{
            border: "none",
            background: "transparent",
            fontSize: 18,
            cursor: "pointer",
        }}
    >
        ✕
    </button>
);
