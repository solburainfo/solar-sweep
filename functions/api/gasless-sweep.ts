import { getRelayerStatus, prepareGaslessSweep } from '../../server/gaslessRelayer';

interface Env {
  SOLANA_MAINNET_RPC_URL?: string;
  RELAYER_PRIVATE_KEY?: string;
  SOLANA_TREASURY_ADDRESS?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const DEFAULT_MAINNET_RPC = 'https://api.mainnet-beta.solana.com';
const DEFAULT_TREASURY = '93erY3rMx8d2AesBVrt8wLf42hsdnErBx27WWroVzxVL';

/**
 * Cloudflare Pages Function for the self-sustaining Gasless Relayer (/api/gasless-sweep).
 * Requires `nodejs_compat` compatibility flag in wrangler.toml / Cloudflare Pages settings.
 */
export const onRequestGet = async (context: PagesContext): Promise<Response> => {
  const rpcUrl = context.env.SOLANA_MAINNET_RPC_URL || DEFAULT_MAINNET_RPC;
  const relayerSecret = context.env.RELAYER_PRIVATE_KEY;
  const status = await getRelayerStatus(rpcUrl, relayerSecret);
  return Response.json(status, { status: 200 });
};

export const onRequestPost = async (context: PagesContext): Promise<Response> => {
  const rpcUrl = context.env.SOLANA_MAINNET_RPC_URL || DEFAULT_MAINNET_RPC;
  const relayerSecret = context.env.RELAYER_PRIVATE_KEY;
  const treasuryAddress =
    context.env.SOLANA_TREASURY_ADDRESS || DEFAULT_TREASURY;

  let body: {
    owner?: string;
    accountAddresses?: string[];
    splitPercent?: number;
    includeLeftoverSol?: boolean;
    referrerAddress?: string;
  };
  try {
    body = (await context.request.json()) ?? {};
  } catch {
    body = {};
  }

  const clientIp =
    context.request.headers.get('CF-Connecting-IP') ?? undefined;

  const result = await prepareGaslessSweep({
    rpcUrl,
    relayerSecret,
    treasuryAddress,
    ownerAddress: body.owner ?? '',
    accountAddresses: Array.isArray(body.accountAddresses)
      ? body.accountAddresses
      : [],
    splitPercent: Number(body.splitPercent ?? 0),
    includeLeftoverSol: Boolean(body.includeLeftoverSol),
    referrerAddress:
      typeof body.referrerAddress === 'string'
        ? body.referrerAddress
        : undefined,
    clientIp,
  });

  const headers: Record<string, string> = {};
  if (!result.ok && result.retryAfterSec) {
    headers['Retry-After'] = String(result.retryAfterSec);
  }

  return Response.json(result, {
    status: result.ok ? 200 : result.status,
    headers,
  });
};

export const onRequest = async (): Promise<Response> => {
  return Response.json(
    { error: 'Method Not Allowed' },
    { status: 405, headers: { Allow: 'GET, POST' } }
  );
};
