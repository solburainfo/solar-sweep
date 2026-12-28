import { getRelayerStatus, prepareGaslessSweep } from '../server/gaslessRelayer';

interface ServerlessRequest {
  method?: string;
  body?: unknown;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  setHeader: (name: string, value: string) => void;
  json: (data: unknown) => void;
}

const DEFAULT_MAINNET_RPC = 'https://api.mainnet-beta.solana.com';
const DEFAULT_TREASURY = '93erY3rMx8d2AesBVrt8wLf42hsdnErBx27WWroVzxVL';

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
) {
  const rpcUrl = process.env.SOLANA_MAINNET_RPC_URL || DEFAULT_MAINNET_RPC;
  const relayerSecret = process.env.RELAYER_PRIVATE_KEY;
  const treasuryAddress =
    process.env.SOLANA_TREASURY_ADDRESS || DEFAULT_TREASURY;

  if (req.method === 'GET') {
    const status = await getRelayerStatus(rpcUrl, relayerSecret);
    return res.status(200).json(status);
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const body = (
    typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body ?? {}
  ) as {
    owner?: string;
    accountAddresses?: string[];
    splitPercent?: number;
    includeLeftoverSol?: boolean;
    referrerAddress?: string;
  };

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
  });

  if (!result.ok) {
    return res.status(result.status).json(result);
  }

  return res.status(200).json(result);
}
