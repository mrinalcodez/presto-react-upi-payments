// packages/react-sdk/src/components/SmartCheckoutModal.tsx

import React, { useEffect } from "react";
import ReactDOM from "react-dom";

export interface SmartCheckoutModalProps {
    children: React.ReactNode;
    onClose: () => void;
}

/**
 * Portal-based checkout modal
 */
export const SmartCheckoutModal: React.FC<
    SmartCheckoutModalProps
> = ({ children, onClose }) => {
    const modalRoot = getModalRoot();

    /**
     * Close on ESC
     */
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                onClose();
            }
        };

        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
        };
    }, [onClose]);

    return ReactDOM.createPortal(
        <Overlay onClick={onClose}>
            <Modal onClick={(e) => e.stopPropagation()}>
                <CloseButton onClick={onClose}>
                    ✕
                </CloseButton>
                {children}
            </Modal>
        </Overlay>,
        modalRoot
    );
};

/**
 * Ensure modal root exists
 */
function getModalRoot(): HTMLElement {
    let root = document.getElementById(
        "smart-checkout-modal-root"
    );

    if (!root) {
        root = document.createElement("div");
        root.id = "smart-checkout-modal-root";
        document.body.appendChild(root);
    }

    return root;
}

/**
 * --- Minimal styles ---
 * Replace with Presto UI primitives
 */

const Overlay: React.FC<
    React.HTMLAttributes<HTMLDivElement>
> = ({ children, ...props }) => (
    <div
        {...props}
        style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
        }}
    >
        {children}
    </div>
);

const Modal: React.FC<
    React.HTMLAttributes<HTMLDivElement>
> = ({ children, ...props }) => (
    <div
        {...props}
        style={{
            background: "#fff",
            borderRadius: 12,
            width: "100%",
            maxWidth: 420,
            padding: 16,
            position: "relative",
        }}
    >
        {children}
    </div>
);

const CloseButton: React.FC<
    React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ ...props }) => (
    <button
        {...props}
        aria-label="Close"
        style={{
            position: "absolute",
            top: 12,
            right: 12,
            background: "transparent",
            border: "none",
            fontSize: 18,
            cursor: "pointer",
        }}
    />
);
