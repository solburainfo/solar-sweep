interface ServerlessRequest {
  method?: string;
  body?: unknown;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  setHeader: (name: string, value: string) => void;
  json: (data: unknown) => void;
  send: (data: string) => void;
}

const DEFAULT_MAINNET_RPC = 'https://api.mainnet-beta.solana.com';

/**
 * Vercel Serverless Function proxy for Solana Mainnet JSON-RPC.
 * Strips browser Origin headers and keeps optional SOLANA_MAINNET_RPC_URL (e.g. Helius/QuickNode key) server-side.
 */
export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const targetUrl = process.env.SOLANA_MAINNET_RPC_URL || DEFAULT_MAINNET_RPC;

  try {
    const body =
      typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {});

    const upstream = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body,
    });

    const text = await upstream.text();
    res.setHeader('Content-Type', 'application/json');
    res.status(upstream.status).send(text);
  } catch (err) {
    res.status(502).json({
      error: 'Upstream RPC request failed',
      details: err instanceof Error ? err.message : String(err),
    });
  }
}
