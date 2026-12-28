interface Env {
  SOLANA_MAINNET_RPC_URL?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const DEFAULT_MAINNET_RPC = 'https://api.mainnet-beta.solana.com';

/**
 * Cloudflare Pages Function proxy for Solana Mainnet JSON-RPC.
 * Strips browser Origin headers and keeps SOLANA_MAINNET_RPC_URL (e.g. Helius key) server-side.
 */
export const onRequestPost = async (context: PagesContext): Promise<Response> => {
  const targetUrl = context.env.SOLANA_MAINNET_RPC_URL || DEFAULT_MAINNET_RPC;

  try {
    const body = await context.request.text();
    const upstream = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: body || '{}',
    });

    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (err) {
    return Response.json(
      {
        error: 'Upstream RPC request failed',
        details: err instanceof Error ? err.message : String(err),
      },
      { status: 502 }
    );
  }
};

export const onRequest = async (): Promise<Response> => {
  return Response.json(
    { error: 'Method Not Allowed' },
    { status: 405, headers: { Allow: 'POST' } }
  );
};
