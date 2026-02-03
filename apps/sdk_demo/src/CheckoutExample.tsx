import React from "react";
import {
    SmartCheckoutButton,
} from "@one-click/react-sdk";

const CheckoutExample: React.FC = () => {
    return (
        <div>
            <h3>Buy Demo Product</h3>
            <p style={{ color: "#6b7280" }}>
                Amount: ₹499
            </p>

            <SmartCheckoutButton
                amount={49900}
                currency="INR"
                customer={{
                    id: "cust_12345",
                    phone: "+919999999999",
                    email: "customer@example.com",
                }}
                preferredMethod="upi"
                label="Pay ₹499"
                onSuccess={(result) => {
                    console.log("Payment success", result);
                }}
                onFailure={(result) => {
                    console.error("Payment failed", result);
                }}
            />
        </div>
    );
};

export default CheckoutExample;
