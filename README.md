# PolyClaw

<img width="715" height="545" alt="Screenshot_2026-02-05_at_16 19 38" src="https://github.com/user-attachments/assets/b7a66e05-3d7e-4dd6-8e92-69aebbf9a2ed" />

OpenClaw skills and examples for the **Polynova API**—research Polymarket, check balances, place orders, and run copy-trading from AI agents.

**Base URL:** `https://polynova-api-server.fly.dev`

---

## What OpenClaw Can Do

| Capability | Auth | What |
|------------|------|------|
| **Research** | No | Markets, events, orderbooks, trader stats, portfolio value |
| **Wallet status** | No | Safe deployed?, USDC balance |
| **Trading** | API key | Place/cancel orders (server-signed) |
| **Copy-trading** | API key | Enable/disable, set allocation for traders |
| **Approvals** | API key | Check status, approve USDC + ERC1155 (gasless) |

Read endpoints are public. Write endpoints (orders, copy-trading, approvals) need an API key.

---

## Prerequisites

- **OpenClaw** — For AI agents. Install and configure per OpenClaw docs.
- **Node 18+** — For running the TypeScript examples.
- **Polynova account** — Connect wallet at [polynova.io](https://polynova.io), create or link Safe, approve USDC.

---

## Setup (2 Steps)

### 1. Get an API Key

1. Go to [polynova.io](https://polynova.io) and connect your wallet.
2. Finish wallet setup (create or link Safe, approve USDC).
3. In the **Wallet Manager**, open the **OpenClaw API Key** section.
4. Click **Generate new key**.
5. Copy the key immediately—it’s shown only once.

### 2. Configure OpenClaw

Add the key to `~/.openclaw/openclaw.json`:

```json
{
  "skills": {
    "entries": {
      "polynova-api": {
        "apiKey": "pk_YOUR_KEY_HERE"
      }
    }
  }
}
```

OpenClaw sends `Authorization: Bearer <apiKey>` on write requests. For the examples, use `POLYNOVA_API_KEY` or `--key=pk_...`.

---

## End-to-End Flow

1. **Research** — Fetch events, markets, orderbooks, trader stats (no auth).
2. **Check readiness** — Safe deployed? Approvals done? USDC balance?
3. **Trade** — Place order via `POST /api/trading/orders/automated` (API key required).
4. **Copy-trade** (optional) — Enable copy-trading for traders you follow.

Pre-trade checklist:
1. `GET /api/trading/safe/status?address={userAddress}` → `deployed: true`, get Safe `address`
2. `GET /api/trading/approval/status-all?safeAddress={safeAddress}` → `allApproved: true`
3. `GET /api/trading/balance/{userAddress}` → sufficient USDC
4. `POST /api/trading/orders/automated` with `userAddress`, `tokenID`, `price`, `size`, `side`

---

## ID Types

| Type | Format | Where to get it |
|------|--------|-----------------|
| **tokenId** | 77-digit CLOB token ID | `markets[].clobTokenIds` in events |
| **conditionId** | 0x hex | `markets[].conditionId` in events |
| **userAddress** | 0x EOA | Wallet that owns the Safe |

---

## Repo Layout

```
PolyClaw/
├── README.md              ← you are here
├── reference.md           ← full API reference (all GET endpoints)
├── TRADING_ENDPOINTS.md   ← write endpoints (wallet, approvals, orders, copy-trading)
├── skills/polynova-api/
│   └── SKILL.md           ← OpenClaw skill definition (agents read this)
└── examples/
    ├── api.ts             ← shared client (get, post with auth)
    ├── fetch-markets.ts   ← events + markets (read-only)
    ├── fetch-orderbook.ts ← orderbook for a token
    ├── fetch-positions.ts ← user positions + portfolio value
    ├── fetch-trader-stats.ts ← top traders + enriched PnL
    ├── research-flow.ts   ← event → orderbook → open interest
    └── trade-flow.ts      ← pre-trade checks + place order (needs API key)
```

---

## Quick Run

```bash
cd examples
npm install

# Read-only (no auth)
npm run markets
npm run orderbook
npm run positions
npm run trader-stats
npm run research

# Trading (needs API key)
POLYNOVA_API_KEY=pk_... npm run trade
# or
npm run trade -- --key=pk_YOUR_KEY
```

---

## Response Format

All API responses:

```json
{
  "success": true,
  "data": { ... },
  "timestamp": 1234567890
}
```

Check `success === true` before using `data`. Errors return `success: false` and `error`.

---

## Key Docs

| Doc | Contents |
|-----|----------|
| **reference.md** | All GET endpoints, params, response shapes |
| **TRADING_ENDPOINTS.md** | Wallet, approvals, orders, copy-trading, auth |
| **skills/polynova-api/SKILL.md** | What OpenClaw agents need (pre-trade flow, IDs, security) |

---

## Security

- **Never pass private keys.** Wallet create/link happens at polynova.io only.
- API keys are scoped to your EOA. Revoke them anytime in the Wallet Manager.
- The server signs orders using stored credentials; OpenClaw only sends intent (tokenId, price, size, side).

---

## Links

- [Polynova](https://polynova.io) — Web app, wallet setup, API key generation
- [Polynova API](https://polynova-api-server.fly.dev) — Base URL
- OpenClaw — Install and docs per OpenClaw project
