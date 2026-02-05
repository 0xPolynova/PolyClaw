/**
 * Fetch markets and events from Polynova API.
 * No API key or private keys required.
 */

import { getEvents, getMarkets } from './api.js';

async function main() {
  console.log('=== Polynova API: Markets ===\n');

  const [eventsRes, marketsRes] = await Promise.all([
    getEvents(3),
    getMarkets(5),
  ]);

  console.log('Events (sample):');
  const events = eventsRes.data as Array<{ id: string; slug: string; title: string; volume?: number }>;
  for (const e of events) {
    console.log(`  - ${e.title} (${e.slug})`);
    if (e.volume != null) console.log(`    volume: $${e.volume?.toLocaleString()}`);
  }

  console.log('\nMarkets (flat list, sample):');
  const markets = marketsRes.data as Array<{ question: string; conditionId: string; slug: string }>;
  for (const m of markets) {
    console.log(`  - ${m.question}`);
    console.log(`    conditionId: ${m.conditionId?.slice(0, 20)}...`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
