/**
 * Trading flow: pre-trade checks and place order.
 *
 * Requirements:
 * - Created/linked Safe in polynova.io
 * - Run approve-all once
 * - Funded Safe with USDC
 *
 * Pass API key via POLYNOVA_API_KEY env or --key=pk_... flag.
 */

import { get, getBalance, getOrderbook, getSafeStatus, post } from './api.js';

const USER_ADDRESS = '0xb55A9cFca537968124cbfc59d3B3fa556fD526bE';
const TOKEN_ID = '51338236787729560681434534660841415073585974762690814047670810862722808070955';

function getApiKey(): string | undefined {
  const key = process.env.POLYNOVA_API_KEY ?? process.argv.find((a) => a.startsWith('--key='))?.slice(6);
  return key || undefined;
}

async function checkSafeStatus() {
  const res = await getSafeStatus(USER_ADDRESS);
  return res.data;
}

async function checkApprovals(safeAddress: string): Promise<{ allApproved?: boolean } | null> {
  try {
    const res = await get<{ allApproved?: boolean }>(
      `/api/trading/approval/status-all?safeAddress=${safeAddress}`
    );
    return res.data;
  } catch {
    return null;
  }
}

async function placeOrder(params: {
  userAddress: string;
  tokenID: string;
  price: number;
  size: number;
  side: 'BUY' | 'SELL';
}) {
  const apiKey = getApiKey();
  return post<{ orderID?: string }>('/api/trading/orders/automated', params, apiKey);
}

async function main() {
  const apiKey = getApiKey();
  console.log('=== Polynova Trading Flow ===\n');
  if (!apiKey) {
    console.log('No API key. Set POLYNOVA_API_KEY or pass --key=pk_... for write calls.\n');
  }

  const safe = await checkSafeStatus();
  console.log('Safe:', safe?.deployed ? 'Deployed' : 'Not deployed', safe?.address ?? '');

  const approvals = safe?.address ? await checkApprovals(safe.address) : null;
  console.log('Approvals:', approvals?.allApproved ? 'OK' : approvals ? 'Missing' : 'Skipped');

  const balRes = await getBalance(USER_ADDRESS);
  console.log('Balance:', balRes.data?.balance ?? 'N/A', 'USDC');

  const obRes = await getOrderbook(TOKEN_ID);
  const bestBid = obRes.data?.bids?.[0]?.price;
  const bestAsk = obRes.data?.asks?.[0]?.price;
  console.log('Orderbook: bid', bestBid, '| ask', bestAsk);

  if (apiKey) {
    // Uncomment to place a real order:
    // const order = await placeOrder({
    //   userAddress: USER_ADDRESS,
    //   tokenID: TOKEN_ID,
    //   price: 55,
    //   size: 10,
    //   side: 'BUY',
    // });
    // console.log('Order:', order);
    console.log('\nReady to trade. Uncomment placeOrder in trade-flow.ts to submit.');
  } else {
    console.log('\nAdd API key to place orders.');
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
