# One-click Smart Checkout SDK
A modular, extensible, and production grade React SDK for one-click payments with UPI, Cards, and wallets featuring smart routing, fallback logic, and a Presto-based design system.

## Table of Contents
1. Overview
2. Design Goals
3. High-Level Architecture
4. Monorepo Structure
5. End-to-End Payment Flow
6. Core Packages Explained:
    * payment-core
    * react-sdk
    * tokenization
    * ui-presto
7. Smart Routing and Fallback Strategy
8. State Machines
9. Security Model
10. Extensibility and Customization
11. Example Integration
12. Mermaid Diagrams
13. Scalability

## Overview
This repository implements a full-stack payment SDK architecture, designed to mirror real-world payment systems:
* Frontend SDK (React)
* Backend-agnostic orchestration
* Pluggable adapters
* Smart routing based on health & rules
* Tokenization & cryptography
* Deterministic state machines
* Presto-based UI system

The SDK is PSP-agnostic, merchant-configurable, and safe by default.

## Design Goals
Primary goals:
* Retry and fallback without double charging
* Pluggable payment providers
* Deterministic behavior via state machines
* Zero raw payment data exposure
* Themeable, merchant-safe UI
* Fast integration(drop-in button)

Explicit Non-goals:
* SDK does not contain PSP logic
* SDK does not store sensitive data
* SDK does not enforce UI opinions

## High-Level Architecture
![High-level architecture](architecture.png)

## Monorepo Structure
```
packages/
├── payment-core/        # Backend orchestration & routing
├── react-sdk/           # Public React SDK
├── tokenization/        # Secure instrument tokenization
├── ui-presto/           # Design system & checkout UI
apps/
└── sdk_demo/            # Example merchant integration
```

## End-to-End Payment Flow
1. Merchant mounts SmartCheckoutProvider
2. SDK fetches merchant config + saved tokens
3. User clicks SmartCheckoutButton
4. SDK creates a PaymentIntent
5. User confirms payment (UPI / Card / Wallet)
6. Backend orchestrator selects best adapter
7. Payment resolves as:
    * SUCCESS
    * PENDING (async)
    * FAILED (retry / fallback)

## Core Packages Explained
`payment-core`

**Purpose**: Backend-side payment execution and routing logic.

**Key Components**:

* `AdapterRegistry`: Registers adapters by method + provider
* `BaseAdapter`: Contract for all PSP adapters
* `PaymentOrchestrator`: Executes payment attempts
* `StateMachine`: Deterministic payment lifecycle
* `HealthSignals`: Rolling health metrics
* `RuleEngine`: Merchant + system routing rules

Why this matters?
* Enables PSP failover
* Prevents flaky provider impact
* Allows merchant-level routing policies

`react-sdk`:

**Purpose**: Public-facing SDK used by merchant apps.

**Key Components**:
```
SmartCheckoutButton
        ↓
useCheckout (hook)
        ↓
CheckoutController (logic)
        ↓
API layer (create / confirm / tokens)
```

Why both a Controller and State Machine?
* Controller → orchestrates async logic
* State Machine → guarantees UI correctness

This separation avoids race conditions and makes flows auditable.

`tokenization`

**Purpose**: Secure, cache-aware tokenization of payment instruments.

**Highlights**:
* Uses Web Crypto (AES-GCM)
* No raw data persistence
* Device-scoped token caching
* Backend-authoritative tokens

This mirrors how real systems avoid PCI scope leakage.

`ui-presto`

**Purpose**: This mirrors how real systems avoid PCI scope leakage.

**Architecture**
```
tokens.ts        → non-overridable invariants
defaultTheme.ts → merchant defaults
ThemeProvider   → deep-merge overrides
Components      → consume theme only
```

This prevents merchants from accidentally breaking UX or accessibility.

## Smart Routing and Fallback Strategy

There are two layers of fallback:
1. At the payment-core backend, PSP failover, health based routing, rule-engine overrides is maintained.
2. At the react-sdk frontend, UX-level fallback, respecting merchant config, and non-retryable states is maintained.

## State Machines

Payment(Backend) handles 
```
START -> PROCESS -> SUCCESS/PENDING/FAILED
```

Checkout(Frontend) handles 
* UI transitions
* Async confirmation flows
* Reset and retry logic

Why this matters?

State machines prevent invalid transitions like:
* Confirming before creating payment
* Retrying after success
* Double confirmation

## Security Model
* Auth - Ephemeral Keys
* Idempotency Keys - Deterministic SDK keys
* Tokens - Opaque, backend-issued
* Crypto - AES-GCM via web crypto
* PII - Never persisted
* PCI - Raw card data never touches SDK

This design keeps the SDK out of PCI scope.

## Extensibility and Customization
1. Add a new payment provider:
    * Implement BaseAdapter
    * Register in AdapterRegistry
    * Optionally add routing rules
2. Customize checkout UI:
    * Use useCheckout
    * Build custom UI
    * Reuse orchestration logic
3. Example Integration
```
<SmartCheckoutProvider
  merchantKey="pk_test_123"
  customer={{ id: "cust_1" }}
>
  <SmartCheckoutButton
    amount={49900}
    currency="INR"
    preferredMethod="upi"
  />
</SmartCheckoutProvider>
```

## Mermaid Diagrams
**Architecture**
![Architecture](architecture.png)
 
**Payment Orchestration**
![Payment Orchestration](payment-orchestration.png)

**Checkout State Machine**
![Checkout State Machine](checkout-state-machine.png)

**Tokenization**
![Tokenization](tokenization.png)

## Scalability
This architecture supports:

* Millions of payments/day
* Multiple PSPs per method
* Gradual rollout of new providers
* Merchant-specific routing
* Safe retries without double charge
* UI evolution without breaking merchants

