import React from "react";
import { SmartCheckoutProvider } from "@one-click/react-sdk";
import CheckoutExample from "./CheckoutExample";

/**
 * SDK Demo App
 *
 * Demonstrates how a merchant integrates
 * the One-Click React SDK.
 */
const App: React.FC = () => {
    return (
        <SmartCheckoutProvider
            merchantKey="demo_merchant_public_key"
            customer={{
                id: "cust_12345",
                phone: "+919999999999",
                email: "customer@example.com",
            }}
            theme={{
                primaryColor: "#2563eb",
                borderRadius: 8,
            }}
        >
            <div
                style={{
                    minHeight: "100vh",
                    backgroundColor: "#f9fafb",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 24,
                }}
            >
                <div
                    style={{
                        maxWidth: 420,
                        width: "100%",
                        backgroundColor: "#ffffff",
                        borderRadius: 8,
                        padding: 24,
                        boxShadow:
                            "0 10px 15px rgba(0,0,0,0.05)",
                    }}
                >
                    <h2
                        style={{
                            marginBottom: 16,
                            textAlign: "center",
                        }}
                    >
                        One-Click Checkout Demo
                    </h2>

                    <CheckoutExample />
                </div>
            </div>
        </SmartCheckoutProvider>
    );
};

export default App;
