/**
 * Polynova API client.
 * Base URL: https://polynova-api-server.fly.dev
 * Read: no auth. Write: pass apiKey for Authorization: Bearer.
 */

const BASE_URL = 'https://polynova-api-server.fly.dev';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp?: number;
}

export async function get<T>(path: string): Promise<ApiResponse<T>> {
  const url = path.startsWith('http') ? path : `${BASE_URL}${path}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${JSON.stringify(json).slice(0, 200)}`);
  }
  return json as ApiResponse<T>;
}

export async function post<T>(
  path: string,
  body: object,
  apiKey?: string
): Promise<ApiResponse<T>> {
  const url = path.startsWith('http') ? path : `${BASE_URL}${path}`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${JSON.stringify(json).slice(0, 200)}`);
  }
  return json as ApiResponse<T>;
}

export async function getMarkets(limit = 5) {
  return get<unknown[]>(`/api/markets?limit=${limit}`);
}

export async function getEvents(limit = 5) {
  return get<unknown[]>(`/api/markets/events?limit=${limit}`);
}

export async function getOrderbook(tokenId: string) {
  return get<{ market: string; asset_id: string; bids: { price: string; size: string }[]; asks: { price: string; size: string }[]; last_trade_price?: string }>(
    `/api/markets/${tokenId}/orderbook`
  );
}

export async function getPositions(address: string, limit = 10) {
  return get<unknown[]>(`/api/data/positions/${address}?limit=${limit}&sizeThreshold=0`);
}

export async function getTrades(address: string, limit = 10) {
  return get<unknown[]>(`/api/data/trades/${address}?limit=${limit}`);
}

export async function getValue(address: string) {
  return get<{ user: string; value: number }[]>(`/api/data/value/${address}`);
}

export async function getTraderEnriched(address: string) {
  return get<{ address: string; totalRealizedPnlUSD: number; totalVolumeUSD: number; winRate: number; roi: number; positionCount: number }>(
    `/api/subgraph/pnl/trader-enriched/${address}`
  );
}

export async function getTopTraders(timeframe = '7d', limit = 10) {
  return get<unknown[]>(`/api/traders/top?timeframe=${timeframe}&limit=${limit}`);
}

export async function getBalance(address: string) {
  return get<{ balance: string; address: string }>(`/api/trading/balance/${address}`);
}

export async function getSafeStatus(address: string) {
  return get<{ deployed: boolean; address: string }>(`/api/trading/safe/status?address=${address}`);
}

export async function getHealth() {
  return get<{ status: string }>('/health');
}
