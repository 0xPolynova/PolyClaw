# Polynova Trading, Wallet & Approval Endpoints

For OpenClaw to trade autonomously, it uses these write endpoints. All require the user's `userAddress` (EOA that owns the Safe). **Never pass private keys**—wallet setup is done once in the Polynova app.

---

## Wallet & Safe

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| GET | `/api/trading/safe/status?address={address}` | - | Check if Safe is deployed |
| POST | `/api/trading/safe/create` | `{ userAddress }` | Create new EOA + Safe (gasless). Server generates key, deploys Safe. |
| POST | `/api/trading/safe/link` | `{ userAddress, privateKey }` | Link existing Safe using EOA private key. **Private key only here—never from OpenClaw.** |
| POST | `/api/trading/safe/import` | `{ userAddress, privateKey }` | Import EOA for bot trading. **Private key only here—never from OpenClaw.** |
| POST | `/api/trading/safe/register` | `{ userAddress, safeAddress }` | Register existing Safe (no key) |
| POST | `/api/trading/safe/check` | `{ userAddress }` | Check Safe status |

**Create vs Link:**
- **Create:** User has no Safe. Server generates new EOA, deploys Safe. User must fund the new Safe with USDC.
- **Link:** User has existing Safe (e.g. from Polymarket). User provides EOA private key once in Polynova app; server stores encrypted. OpenClaw never sees the key.

---

## Approvals

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| GET | `/api/trading/approval/status?user=&token=&spender=` | - | Check single token approval |
| GET | `/api/trading/approval/status-all?safeAddress=` | - | Check all required approvals (pass Safe address from safe/status) |
| POST | `/api/trading/approval/approve` | `{ userAddress, tokenAddress, spenderAddress }` | Approve single token |
| POST | `/api/trading/approval/approve-all` | `{ userAddress }` | Approve all for trading (USDC + ERC1155). Gasless. |

**Flow:** Before trading, user must run approve-all once (in Polynova app or via API).

---

## Trading

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/trading/orders/automated` | `{ userAddress, tokenID, price, size, side, feeRateBps? }` | Place order (server signs with stored key). **Primary endpoint for OpenClaw.** |
| POST | `/api/trading/orders/cancel` | `{ orderID, userAddress, signature }` | Cancel order (client signs) |
| POST | `/api/trading/orders/create` | `{ tokenID, price, size, side, userAddress, signature, ... }` | Create order (client signs, server submits) |

**Automated order params:**
- `tokenID`: CLOB token ID (77-digit string)
- `price`: 0–100 (cents, e.g. 55 = $0.55)
- `size`: Number of shares
- `side`: `"BUY"` or `"SELL"`
- `feeRateBps`: Optional fee in basis points

---

## Copy-Trading

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/copy-trading/enable` | `{ userAddress, safeWallet, traderAddress, allocationPercentage, maxTradeSize, ... }` | Enable copy-trading for a trader |
| POST | `/api/copy-trading/disable` | `{ userAddress, traderAddress }` | Disable |
| PUT | `/api/copy-trading/settings` | `{ userAddress, ... }` | Update settings |
| POST | `/api/copy-trading/execute-lightning` | `{ userAddress, ... }` | Manual trigger (advanced) |

---

## Pre-Trade Checklist (OpenClaw)

1. `GET /api/trading/safe/status?address={userAddress}` → `deployed: true`, get `address` (Safe)
2. `GET /api/trading/approval/status-all?safeAddress={safeAddress}` → `allApproved: true`
3. `GET /api/trading/balance/{userAddress}` → sufficient USDC
4. `POST /api/trading/orders/automated` with `userAddress`, `tokenID`, `price`, `size`, `side`

---

## Auth

Write endpoints require an API key:

```
Authorization: Bearer <api_key>
```

Get the key at [polynova.io](https://polynova.io) → Wallet Manager → OpenClaw API Key. Add to `~/.openclaw/openclaw.json`:

```json
{
  "skills": {
    "entries": {
      "polynova-api": {
        "apiKey": "pk_..."
      }
    }
  }
}
```

Keys are scoped to the user's EOA. The server verifies the key and rejects requests for other users.
