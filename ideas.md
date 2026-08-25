# FridgePolice Design Direction

## Three stylistic approaches

### Theme Name: Pantry Dispatch
Very Brief Intro: A warm editorial operations board inspired by handwritten fridge notes, kitchen labels, and neighborhood bulletin boards. It makes messy shared-living logistics feel calm, legible, and human.
Probability: 0.07

### Theme Name: Citrus Signal
Very Brief Intro: A bright, playful utility interface with citrus accents, crisp cards, and high-contrast action states. It treats food inventory as a friendly coordination tool rather than a sterile database.
Probability: 0.04

### Theme Name: Midnight Fridge
Very Brief Intro: A dark, neon-accented control room for late-night roommate food operations. It emphasizes urgency, alerts, and state changes with luminous status signals.
Probability: 0.02

## Chosen approach: Pantry Dispatch

### Design Movement
Contemporary editorial utility design with a touch of Swiss information design and tactile kitchen ephemera.

### Core Principles
1. **Operational clarity:** every item state, owner, quantity, and action is immediately legible.
2. **Human warmth:** parchment surfaces, ink-like typography, and food-inspired accents keep the tool inviting.
3. **State as signal:** approvals, requests, spoilage, and reality corrections use strong but restrained color cues.
4. **Dense where useful, spacious where consequential:** inventory data is compact; action surfaces have room to breathe.

### Color Philosophy
The base is warm paper and deep ink, echoing a refrigerator note or community ledger. A signature pickle-green signals healthy inventory and confirmed state, while tomato-red is reserved for stale or corrective actions. Mustard and citrus accents add appetite and energy without turning the interface childish.

### Layout Paradigm
Use an asymmetric editorial dashboard: a narrow dispatch rail on the left, a broad inventory canvas in the middle, and a contextual scenario panel on the right. On mobile, the rail becomes a compact header and the scenario panel drops below the inventory.

### Signature Elements
A clipped paper-note header, monospaced micro-labels for system states, and small food-stamp motifs for item identity.

### Interaction Philosophy
Actions should feel like updating a shared kitchen ledger. Every mutation produces a visible state change and plain-language explanation. Destructive or corrective actions ask for confirmation only when needed; common actions remain one tap away.

### Animation
Use quick 160–220ms transitions for buttons and state badges. Newly updated items briefly lift and settle; stale-state warnings pulse once, never continuously. Respect reduced-motion preferences. Do not animate layout-heavy dimensions.

### Typography System
Use Fraunces for display headlines and IBM Plex Mono for labels and metadata, with a readable system sans for body copy. Headlines are compact and characterful; labels are uppercase, tracked, and deliberate.

### Brand Essence
FridgePolice is a friendly command center for roommates who want the shared fridge to stay fair, visible, and honest. Personality: **watchful, warm, practical**.

### Brand Voice
Headlines sound like calm dispatches, CTAs sound direct, and microcopy explains consequences without blame.
Example lines: “Keep the fridge honest.” “Log it before it disappears.”

### Wordmark & Logo
A bold graphic mark combining a fridge door outline with a small badge/starburst, no text in the mark. The wordmark uses a compact editorial serif paired with monospaced utility labels.

### Signature Brand Color
**Pickle Green — #6C8B4A**, an ownable, grounded green that suggests freshness, shared trust, and a physical kitchen object rather than generic SaaS blue.
