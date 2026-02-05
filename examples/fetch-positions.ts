/**
 * Fetch user positions from Polynova API.
 * Uses a public test address - replace with any 0x address.
 * No API key or private keys required.
 */

import { getPositions, getValue } from './api.js';

const TEST_ADDRESS = '0xb55A9cFca537968124cbfc59d3B3fa556fD526bE';

async function main() {
  console.log('=== Polynova API: User Positions ===\n');
  console.log(`Address: ${TEST_ADDRESS}\n`);

  const [valueRes, positionsRes] = await Promise.all([
    getValue(TEST_ADDRESS),
    getPositions(TEST_ADDRESS, 5),
  ]);

  const value = valueRes.data?.[0];
  if (value) {
    console.log(`Portfolio value: $${value.value.toFixed(2)}`);
  }

  console.log('\nPositions:');
  const positions = positionsRes.data as Array<{
    title: string;
    size: number;
    avgPrice: number;
    curPrice: number;
    cashPnl: number;
    percentPnl: number;
    outcome: string;
  }>;
  for (const p of positions) {
    console.log(`  - ${p.title}`);
    console.log(`    outcome: ${p.outcome} | size: ${p.size?.toFixed(2)} | avg: ${p.avgPrice} | cur: ${p.curPrice}`);
    console.log(`    PnL: $${p.cashPnl?.toFixed(2)} (${p.percentPnl?.toFixed(2)}%)`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
