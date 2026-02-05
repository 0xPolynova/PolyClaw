/**
 * Fetch top traders and enriched PNL stats from Polynova API.
 * No API key or private keys required.
 */

import { getTopTraders, getTraderEnriched, getTrades } from './api.js';

async function main() {
  console.log('=== Polynova API: Trader Stats ===\n');

  const topRes = await getTopTraders('7d', 5);
  const traders = topRes.data as Array<{ address: string; name?: string | null; totalVolumeUSD: number; totalPnlUSD: number; winRate: number }>;

  for (const t of traders) {
    console.log(`\n--- ${t.address.slice(0, 10)}...${t.address.slice(-6)} ---`);
    console.log(`  name: ${t.name ?? 'N/A'} | volume: $${t.totalVolumeUSD?.toLocaleString()} | PnL: $${t.totalPnlUSD?.toLocaleString()} | winRate: ${t.winRate}%`);

    const enriched = await getTraderEnriched(t.address);
    const e = enriched.data;
    if (e) {
      console.log(`  enriched: ROI ${e.roi?.toFixed(2)}% | positions ${e.positionCount} | biggestWin $${e.totalRealizedPnlUSD?.toFixed(2)}`);
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
