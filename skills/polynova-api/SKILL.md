---
name: polynova-api
description: Call Polynova API for Polymarket research and trading. Use when OpenClaw needs markets, orderbooks, trader stats, positions, or to place orders. API key required for writes.
metadata: {"openclaw":{"emoji":"🦞","homepage":"https://polynova.io","primaryEnv":"POLYNOVA_API_KEY"}}
---

# Polynova API

**Base:** `https://polynova-api-server.fly.dev`  
**Responses:** `{ success, data, timestamp }`

**Read:** No auth. **Write (orders, copy-trading, approvals):** `Authorization: Bearer <apiKey>`. Get key at polynova.io → Wallet Manager → OpenClaw API Key. Store in `~/.openclaw/openclaw.json` under `skills.entries.polynova-api.apiKey`.

---

## Read (no auth)

| Endpoint | Notes |
|----------|-------|
| `GET /api/markets/events?limit=N` | Events with markets, clobTokenIds |
| `GET /api/markets/{tokenId}/orderbook` | Bids, asks, last_trade_price |
| `GET /api/data/positions/{address}` | User positions |
| `GET /api/data/value/{address}` | Portfolio value USD |
| `GET /api/subgraph/pnl/trader-enriched/{address}` | PnL, volume, winRate, roi |
| `GET /api/trading/balance/{address}` | USDC balance |
| `GET /api/trading/safe/status?address={address}` | Safe deployed? address |

---

## Write (auth required)

**Header:** `Authorization: Bearer <apiKey>`

### Wallet
- `POST /api/trading/safe/create` — `{ userAddress }` — Create EOA+Safe (gasless)
- `POST /api/trading/safe/link` — Private key only in Polynova app, never here

### Approvals
- `POST /api/trading/approval/approve-all` — `{ userAddress }` — Approve USDC + ERC1155 (gasless)

### Trading
- `POST /api/trading/orders/automated` — `{ userAddress, tokenID, price, size, side }`
  - `tokenID`: 77-digit CLOB token ID
  - `price`: 0–100 (cents)
  - `size`: shares
  - `side`: `"BUY"` or `"SELL"`

### Copy-trading
- `POST /api/copy-trading/enable` — `{ userAddress, safeWallet, traderAddress, allocationPercentage, maxTradeSize }`
- `POST /api/copy-trading/disable` — `{ userAddress, traderAddress }`

---

## Pre-trade flow

1. `GET /api/trading/safe/status?address={userAddress}` → `deployed: true`, get `address` (Safe)
2. `GET /api/trading/approval/status-all?safeAddress={safeAddress}` → `allApproved: true`
3. `GET /api/trading/balance/{userAddress}` → sufficient USDC
4. `POST /api/trading/orders/automated` with `userAddress`, `tokenID`, `price`, `size`, `side`

---

## ID types

- **tokenId**: 77-digit CLOB token ID (from markets/events)
- **conditionId**: 0x hex
- **userAddress**: 0x EOA that owns the Safe

---

## Security

Never pass private keys. Wallet create/link happens at polynova.io. OpenClaw uses the API key to act on behalf of the user.
