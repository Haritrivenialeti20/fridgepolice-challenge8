# FridgePolice — Challenge 8 Implementation Notes

## What the prototype does

FridgePolice is a browser-only roommate food-tracking prototype. It lets users log shared food, request a portion, approve a request, expire an approval, distinguish identical physical items with stable IDs, and correct inventory when the physical fridge no longer matches the app. State persists in localStorage so a reviewer can refresh without losing the working scenario.

## Scenario handling

### 1. Concurrency collision

Portion requests are guarded by the current item state and an existing active-request check. Once a request reserves the final portion, a second request for the same item is rejected with a visible message. The UI exposes a race simulator so the behavior can be tested directly.

### 2. Spoilage ghost

Approvals have a 24-hour lifecycle. The prototype exposes an explicit “Expire approval” action for deterministic review, and an interval automatically expires approvals older than 24 hours. Expiry releases an unconsumed requested state back to available inventory.

### 3. Identical item identity

Every logged item receives a stable generated ID such as `fp-044`. The two ketchup seed records intentionally share the same product family but retain separate owners, quantities, notes, and physical markers. React cards also use the stable ID as their key.

### 4. Phantom eater and reality desync

A reviewer can mark any item as gone during a reality check. The item quantity becomes zero, its status becomes gone, and pending or approved requests for that item expire. This makes the physical correction explicit instead of leaving the system confidently wrong.

## Engineering decisions

The project intentionally uses local state and localStorage, as permitted by the challenge. The implementation does not add authentication, payments, or a database. The main priority is observable correctness: each scenario has a visible state transition, a guardrail, and a plain-language feedback message. The UI is designed as a warm editorial dispatch board rather than a generic CRUD form so the system rules remain easy to scan.

## Verification

Run `pnpm install` and `pnpm run check` from the project root, then `pnpm run build`. Manually verify the race simulator, approval lifecycle, identity check, reality correction, item logging, and refresh persistence in the browser.
