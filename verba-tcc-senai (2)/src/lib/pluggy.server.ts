import type { PluggyInvestment } from '@/features/finance/investments';

const API = "https://api.pluggy.ai";

export async function pluggyApiKey(): Promise<string> {
  const res = await fetch(`${API}/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      clientId: process.env["PLUGGY_CLIENT_ID"],
      clientSecret: process.env["PLUGGY_CLIENT_SECRET"],
    }),
  });
  if (!res.ok) {
    console.error("[pluggy] auth failed", res.status, await res.text());
    throw new Error("Não foi possível autenticar na Pluggy");
  }
  return ((await res.json()) as { apiKey: string }).apiKey;
}

async function get<T>(apiKey: string, path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { headers: { "X-API-KEY": apiKey } });
  if (!res.ok) {
    console.error("[pluggy] GET failed", path, res.status, await res.text());
    throw new Error("Falha ao consultar a Pluggy");
  }
  return (await res.json()) as T;
}

export async function createConnectToken(): Promise<string> {
  const apiKey = await pluggyApiKey();
  const res = await fetch(`${API}/connect_token`, {
    method: "POST",
    headers: { "X-API-KEY": apiKey, "Content-Type": "application/json" },
    body: "{}",
  });
  if (!res.ok) {
    console.error("[pluggy] connect_token failed", res.status, await res.text());
    throw new Error("Não foi possível iniciar a conexão");
  }
  return ((await res.json()) as { accessToken: string }).accessToken;
}

type PluggyTx = {
  id: string;
  description: string;
  amount: number;
  date: string;
  type: "DEBIT" | "CREDIT";
  category?: string | null;
};

async function fetchInvestments(apiKey: string, itemId: string): Promise<PluggyInvestment[]> {
  const investments: PluggyInvestment[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await get<{ results: PluggyInvestment[]; totalPages: number }>(apiKey, `/investments?itemId=${encodeURIComponent(itemId)}&pageSize=500&page=${page}`);
    investments.push(...result.results);
    totalPages = result.totalPages;
    page += 1;
  } while (page <= totalPages);
  return investments;
}

export async function fetchItemData(itemId: string) {
  const apiKey = await pluggyApiKey();
  const [item, accounts, investmentResult] = await Promise.all([
    get<{ connector?: { name?: string } }>(apiKey, `/items/${itemId}`),
    get<{ results: { id: string }[] }>(apiKey, `/accounts?itemId=${itemId}`),
    fetchInvestments(apiKey, itemId).then(investments => ({ investments, investmentError: false })).catch(error => {
      console.error('[pluggy] investments unavailable', error);
      return { investments: [] as PluggyInvestment[], investmentError: true };
    }),
  ]);
  const txs: PluggyTx[] = [];
  for (const acc of accounts.results) {
    const page = await get<{ results: PluggyTx[] }>(apiKey, `/v2/transactions?accountId=${acc.id}`);
    txs.push(...page.results);
  }
  return { bankName: item.connector?.name ?? "Banco", txs, investments: investmentResult.investments, investmentError: investmentResult.investmentError };
}
