/**
 * Fetch orderbook for a market from Polynova API.
 * Uses known token ID (Kevin Warsh Fed chair market).
 * No API key or private keys required.
 */

import { getOrderbook } from './api.js';

// Kevin Warsh Fed chair market - Yes outcome token
const TOKEN_ID = '51338236787729560681434534660841415073585974762690814047670810862722808070955';

async function main() {
  console.log('=== Polynova API: Orderbook ===\n');
  console.log(`Token ID: ${TOKEN_ID.slice(0, 40)}...\n`);

  const res = await getOrderbook(TOKEN_ID);
  const ob = res.data;

  console.log(`Market: ${ob.market}`);
  console.log(`Last trade price: ${ob.last_trade_price ?? 'N/A'}`);
  console.log('\nTop 5 bids:');
  for (const b of (ob.bids ?? []).slice(0, 5)) {
    console.log(`  ${b.price} @ ${b.size}`);
  }
  console.log('\nTop 5 asks:');
  for (const a of (ob.asks ?? []).slice(0, 5)) {
    console.log(`  ${a.price} @ ${a.size}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
