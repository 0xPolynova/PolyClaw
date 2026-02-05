/**
 * Full research flow: markets -> orderbook -> OI.
 * Demonstrates chained API calls for OpenClaw-style research.
 * No API key or private keys required.
 */

import { get } from './api.js';

async function main() {
  console.log('=== Polynova API: Research Flow ===\n');

  // 1. Get events
  const eventsRes = await get<Array<{ slug: string; title: string; markets?: Array<{ conditionId: string; clobTokenIds?: string }> }>>(
    '/api/markets/events?limit=2'
  );
  const events = eventsRes.data ?? [];
  console.log(`Fetched ${events.length} events\n`);

  for (const event of events) {
    console.log(`Event: ${event.title}`);
    const markets = event.markets ?? [];
    if (markets.length === 0) continue;

    const market = markets[0];
    let tokenId: string | null = null;
    if (typeof market.clobTokenIds === 'string') {
      try {
        const ids = JSON.parse(market.clobTokenIds) as string[];
        tokenId = ids?.[0] ?? null;
      } catch {
        tokenId = null;
      }
    }

    if (tokenId && market.conditionId) {
      // 2. Orderbook
      const obRes = await get<{ bids: { price: string; size: string }[]; asks: { price: string; size: string }[]; last_trade_price?: string }>(
        `/api/markets/${tokenId}/orderbook`
      );
      const ob = obRes.data;
      const bestBid = ob.bids?.[0];
      const bestAsk = ob.asks?.[0];
      console.log(`  last_trade: ${ob.last_trade_price ?? 'N/A'} | best bid: ${bestBid?.price ?? 'N/A'} | best ask: ${bestAsk?.price ?? 'N/A'}`);

      // 3. OI
      const oiRes = await get<{ conditionId: string; amountUSD: number }>(`/api/subgraph/oi/market/${market.conditionId}`);
      console.log(`  open interest: $${oiRes.data?.amountUSD?.toLocaleString() ?? 'N/A'}`);
    }
    console.log('');
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
