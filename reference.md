# Polynova API Reference

Base URL: `https://polynova-api-server.fly.dev`

All responses: `{ success: boolean, data: any, timestamp?: number }`.

**Auth:** Read endpoints = no key. Write endpoints = `Authorization: Bearer <apiKey>`. Get key at polynova.io → Wallet Manager → OpenClaw API Key.

---

## Health & System
| Endpoint | Method | Response data |
|----------|--------|---------------|
| `/health` | GET | `{ status, timestamp, clob_market_ws, api_credentials }` |
| `/` | GET | `{ name, version, description, endpoints, features }` |

---

## Markets
| Endpoint | Params | Response data |
|----------|--------|---------------|
| `/api/markets/events?limit=N` | limit | array of events: `id`, `slug`, `title`, `markets[]` with `clobTokenIds`, `conditionId` |
| `/api/markets?limit=N` | limit | array of markets: `id`, `question`, `conditionId`, `slug`, `endDate` |
| `/api/markets/{tokenId}/orderbook` | tokenId | `{ market, asset_id, bids, asks, last_trade_price, min_order_size, tick_size }` |
| `/api/markets-cache?limit=N` | limit | array: `condition_id`, `question`, `slug`, `token_ids`, `volume_24hr` |

---

## Data (User)
| Endpoint | Params | Response data |
|----------|--------|---------------|
| `/api/data/positions/{address}` | limit, sizeThreshold | array: `asset`, `conditionId`, `size`, `avgPrice`, `currentValue`, `cashPnl`, `title`, `slug`, `outcome` |
| `/api/data/trades/{address}` | limit | array: `side`, `asset`, `size`, `price`, `timestamp`, `title`, `outcome`, `transactionHash` |
| `/api/data/value/{address}` | - | `[{ user, value }]` — portfolio value USD |
| `/api/data/closed-positions/{address}` | limit | closed positions with `realizedPnl`, `title` |

---

## Trading (Read-only)
| Endpoint | Params | Response data |
|----------|--------|---------------|
| `/api/trading/safe/status` | address | `{ deployed, address }` |
| `/api/trading/orderbook/{tokenId}` | - | same as markets orderbook |
| `/api/trading/balance/{address}` | - | `{ balance, address }` — USDC |
| `/api/trading/prices/{tokenId}` | - | `{ bestBid, bestAsk, spread }` |

---

## Subgraph
| Endpoint | Params | Response data |
|----------|--------|---------------|
| `/api/subgraph/pnl/trader-enriched/{address}` | - | `{ address, totalRealizedPnlUSD, totalVolumeUSD, winRate, roi, positionCount }` |
| `/api/subgraph/pnl/top-traders` | limit | `{ traders }` — each: `address`, `totalPnlUSD`, `totalVolumeUSD` |
| `/api/subgraph/oi/market/{conditionId}` | - | `{ conditionId, amount, amountUSD }` |

---

## Traders
| Endpoint | Params | Response data |
|----------|--------|---------------|
| `/api/traders/top` | timeframe, limit | array: `address`, `totalVolumeUSD`, `totalPnlUSD`, `winRate` |

---

## Agents
| Endpoint | Params | Response data |
|----------|--------|---------------|
| `/api/agents/limits` | userAddress | `{ limits: { maxTraders, maxTradeSize, hasActiveRental } }` |

---

## Known Test Data

**Token ID (Kevin Warsh Fed chair):** `51338236787729560681434534660841415073585974762690814047670810862722808070955`

**Condition ID:** `0x61b66d02793b4a68ab0cc25be60d65f517fe18c7d654041281bb130341244fcc`

**Test address:** `0xb55A9cFca537968124cbfc59d3B3fa556fD526bE`
