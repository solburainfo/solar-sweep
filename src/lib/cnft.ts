import {
  Connection,
  PublicKey,
  Transaction,
  TransactionInstruction,
} from '@solana/web3.js';

export const BUBBLEGUM_PROGRAM_ID = new PublicKey(
  'BGUMAp9Gq7iTEuizy4pqaxsTyUCBK68MDfK752saRPUY'
);
export const SPL_ACCOUNT_COMPRESSION_PROGRAM_ID = new PublicKey(
  'cmtDvXumGCrqC1Age74AVPhSRVXJMd8PJS91L8KbNCK'
);
export const SPL_NOOP_PROGRAM_ID = new PublicKey(
  'noopb9bkMVfRPU8AsbpTUg8AQkHtKwMYZiFUjNRtMmV'
);

// Anchor discriminator for bubblegum::instruction::Burn
// sha256("global:burn")[0..8] = [116, 110, 29, 56, 107, 219, 42, 93]
const BUBBLEGUM_BURN_DISCRIMINATOR = Uint8Array.from([
  116, 110, 29, 56, 107, 219, 42, 93,
]);

export interface ScannedCnft {
  id: string; // asset ID (mint/pubkey)
  name: string;
  symbol?: string;
  imageUri?: string;
  tree: string;
  leafId: number;
  dataHash: string;
  creatorHash: string;
  root?: string;
  collectionName?: string;
  isDemo?: boolean;
}

export const DEMO_CNFTS: ScannedCnft[] = [
  {
    id: 'DemoCnftSpam1111111111111111111111111111111',
    name: 'FREE 5000 USDC Voucher (Claim)',
    symbol: 'SPAM',
    tree: 'DemoTree11111111111111111111111111111111111',
    leafId: 42,
    dataHash: '11111111111111111111111111111111',
    creatorHash: '11111111111111111111111111111111',
    collectionName: 'Unverified Airdrop Spam',
    isDemo: true,
  },
];

function writeUint64LE(buf: Uint8Array, offset: number, value: bigint): void {
  let v = value;
  for (let i = 0; i < 8; i++) {
    buf[offset + i] = Number(v & 0xffn);
    v >>= 8n;
  }
}

function writeUint32LE(buf: Uint8Array, offset: number, value: number): void {
  buf[offset] = value & 0xff;
  buf[offset + 1] = (value >>> 8) & 0xff;
  buf[offset + 2] = (value >>> 16) & 0xff;
  buf[offset + 3] = (value >>> 24) & 0xff;
}

/**
 * Pure TypeScript Bubblegum `burn` instruction builder (0 custom contracts).
 * Exact 116-byte payload layout:
 *  - 8 bytes:  discriminator [116,110,29,56,107,219,42,93]
 *  - 32 bytes: root
 *  - 32 bytes: data_hash
 *  - 32 bytes: creator_hash
 *  - 8 bytes:  nonce (u64 LE — equals leaf_id)
 *  - 4 bytes:  index (u32 LE — equals leaf_id)
 */
export function buildBubblegumBurnInstruction(params: {
  owner: PublicKey;
  merkleTree: PublicKey;
  rootBytes: Uint8Array;
  dataHashBytes: Uint8Array;
  creatorHashBytes: Uint8Array;
  nonce: bigint | number;
  index: number;
  proofAccounts: PublicKey[];
}): TransactionInstruction {
  if (
    params.rootBytes.length !== 32 ||
    params.dataHashBytes.length !== 32 ||
    params.creatorHashBytes.length !== 32
  ) {
    throw new Error('Bubblegum burn hashes (root/dataHash/creatorHash) must be 32 bytes each.');
  }

  const [treeAuthority] = PublicKey.findProgramAddressSync(
    [params.merkleTree.toBuffer()],
    BUBBLEGUM_PROGRAM_ID
  );

  const data = new Uint8Array(8 + 32 + 32 + 32 + 8 + 4);
  data.set(BUBBLEGUM_BURN_DISCRIMINATOR, 0);
  data.set(params.rootBytes, 8);
  data.set(params.dataHashBytes, 40);
  data.set(params.creatorHashBytes, 72);
  writeUint64LE(data, 104, BigInt(params.nonce));
  writeUint32LE(data, 112, params.index >>> 0);

  return new TransactionInstruction({
    programId: BUBBLEGUM_PROGRAM_ID,
    keys: [
      { pubkey: treeAuthority, isSigner: false, isWritable: false },
      { pubkey: params.owner, isSigner: true, isWritable: false }, // leaf_owner
      { pubkey: params.owner, isSigner: true, isWritable: false }, // leaf_delegate
      { pubkey: params.merkleTree, isSigner: false, isWritable: true },
      { pubkey: SPL_NOOP_PROGRAM_ID, isSigner: false, isWritable: false },
      {
        pubkey: SPL_ACCOUNT_COMPRESSION_PROGRAM_ID,
        isSigner: false,
        isWritable: false,
      },
      { pubkey: SystemProgramIdCompat, isSigner: false, isWritable: false },
      ...params.proofAccounts.map((pubkey) => ({
        pubkey,
        isSigner: false,
        isWritable: false,
      })),
    ],
    data: Buffer.from(data),
  });
}

const SystemProgramIdCompat = new PublicKey('11111111111111111111111111111111');

interface DasAssetItem {
  id?: string;
  burnt?: boolean;
  compression?: {
    compressed?: boolean;
    tree?: string;
    leaf_id?: number;
    data_hash?: string;
    creator_hash?: string;
  };
  content?: {
    metadata?: {
      name?: string;
      symbol?: string;
    };
    links?: {
      image?: string;
    };
  };
  grouping?: Array<{
    group_key?: string;
    group_value?: string;
  }>;
}

/**
 * Scans compressed NFTs (cNFTs) via Helius DAS `getAssetsByOwner` through the app's RPC endpoint.
 * Gracefully returns [] if the RPC provider does not support DAS or times out.
 */
export async function scanCompressedNfts(
  rpcEndpoint: string,
  ownerAddress: string
): Promise<ScannedCnft[]> {
  if (!rpcEndpoint || !ownerAddress) return [];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(rpcEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 'solbura-cnft-scan',
        method: 'getAssetsByOwner',
        params: {
          ownerAddress,
          page: 1,
          limit: 100,
          displayOptions: {
            showFungible: false,
            showNativeBalance: false,
          },
        },
      }),
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      error?: unknown;
      result?: { items?: DasAssetItem[] };
    };
    if (json.error || !Array.isArray(json.result?.items)) return [];

    const cnfts: ScannedCnft[] = [];
    for (const item of json.result.items) {
      if (item.burnt) continue;
      if (!item.compression?.compressed) continue;
      if (!item.id || !item.compression.tree) continue;
      if (!item.compression.data_hash || !item.compression.creator_hash) continue;

      cnfts.push({
        id: item.id,
        name: item.content?.metadata?.name?.trim() || 'Compressed NFT',
        symbol: item.content?.metadata?.symbol?.trim() || 'cNFT',
        imageUri: item.content?.links?.image,
        tree: item.compression.tree,
        leafId: Number(item.compression.leaf_id ?? 0),
        dataHash: item.compression.data_hash,
        creatorHash: item.compression.creator_hash,
      });
    }
    return cnfts;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

interface DasProofResult {
  root?: string;
  proof?: string[];
  leaf?: string;
  node_index?: number;
}

/**
 * Parses the on-chain SPL Account Compression ConcurrentMerkleTree V1 header & layout
 * to compute the exact cached canopy depth (0 if no canopy or unrecognized layout).
 *
 * Layout (`@solana/spl-account-compression@0.4.1`):
 *  - Header (56 bytes):
 *    - 1 byte:  account discriminant (1 = Tree)
 *    - 1 byte:  header version (0 = V1)
 *    - 4 bytes: maxBufferSize (u32 LE)
 *    - 4 bytes: maxDepth (u32 LE)
 *    - 32 bytes authority, 8 bytes creationSlot, 1 byte isBatchInitialized, 5 bytes padding
 *  - Tree core (before canopy):
 *    - 24 bytes: sequenceNumber (u64) + activeIndex (u64) + bufferSize (u64)
 *    - (maxBufferSize + 1) * (40 + 32 * maxDepth) bytes: changeLogs + rightMostPath
 *  - Canopy (tail): (2^(canopyDepth + 1) - 2) * 32 bytes
 */
export function parseMerkleTreeCanopyDepth(data: Uint8Array): number {
  if (data.byteLength < 56) return 0;
  if (data[0] !== 1 || data[1] !== 0) return 0;

  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const maxBufferSize = view.getUint32(2, true);
  const maxDepth = view.getUint32(6, true);
  if (maxDepth <= 0 || maxDepth > 32 || maxBufferSize <= 0 || maxBufferSize > 4096) {
    return 0;
  }

  const canopyOffset = 56 + 24 + (maxBufferSize + 1) * (40 + 32 * maxDepth);
  const canopyByteLength = data.byteLength - canopyOffset;
  if (canopyByteLength <= 0 || canopyByteLength % 32 !== 0) return 0;

  const rawDepth = Math.log2(canopyByteLength / 32 + 2) - 1;
  if (!Number.isFinite(rawDepth) || rawDepth <= 0) return 0;

  const canopyDepth = Math.round(rawDepth);
  const expectedBytes = (2 ** (canopyDepth + 1) - 2) * 32;
  if (expectedBytes !== canopyByteLength) return 0;

  return Math.min(canopyDepth, maxDepth);
}

/**
 * Fetches Merkle proof via DAS `getAssetProof`, trims cached on-chain canopy nodes
 * from the tree account so deep trees stay under Solana's 1232-byte TX limit,
 * and constructs a native Bubblegum `burn` TX.
 */
export async function buildBurnCnftTransaction(params: {
  rpcEndpoint: string;
  connection: Connection;
  owner: PublicKey;
  cnft: ScannedCnft;
}): Promise<{ tx: Transaction; lastValidBlockHeight: number }> {
  const merkleTreePk = new PublicKey(params.cnft.tree);

  const [res, treeAccountInfo, { blockhash, lastValidBlockHeight }] =
    await Promise.all([
      fetch(params.rpcEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 'solbura-cnft-proof',
          method: 'getAssetProof',
          params: { id: params.cnft.id },
        }),
      }),
      params.connection
        .getAccountInfo(merkleTreePk, 'confirmed')
        .catch(() => null),
      params.connection.getLatestBlockhash('confirmed'),
    ]);

  if (!res.ok) {
    throw new Error(`Failed to fetch cNFT Merkle proof (HTTP ${res.status}).`);
  }
  const json = (await res.json()) as {
    error?: { message?: string };
    result?: DasProofResult;
  };
  if (json.error || !json.result?.root || !Array.isArray(json.result.proof)) {
    throw new Error(json.error?.message || 'Merkle proof unavailable for this cNFT.');
  }

  const rootBytes = new PublicKey(json.result.root).toBytes();
  const dataHashBytes = new PublicKey(params.cnft.dataHash).toBytes();
  const creatorHashBytes = new PublicKey(params.cnft.creatorHash).toBytes();
  const proofAccounts = json.result.proof.map((p) => new PublicKey(p));

  const canopyDepth = treeAccountInfo?.data
    ? parseMerkleTreeCanopyDepth(treeAccountInfo.data)
    : 0;
  const trimmedProof =
    canopyDepth > 0
      ? proofAccounts.slice(0, Math.max(0, proofAccounts.length - canopyDepth))
      : proofAccounts;

  const burnIx = buildBubblegumBurnInstruction({
    owner: params.owner,
    merkleTree: merkleTreePk,
    rootBytes,
    dataHashBytes,
    creatorHashBytes,
    nonce: params.cnft.leafId,
    index: params.cnft.leafId,
    proofAccounts: trimmedProof,
  });

  const tx = new Transaction();
  tx.recentBlockhash = blockhash;
  tx.feePayer = params.owner;
  tx.add(burnIx);

  let serializedSize = 0;
  try {
    serializedSize = tx.serialize({
      requireAllSignatures: false,
      verifySignatures: false,
    }).length;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('Transaction too large')) {
      throw new Error(
        `This cNFT Merkle tree (depth ${proofAccounts.length}, canopy ${canopyDepth}) exceeds Solana's 1232-byte transaction limit (${msg}).`
      );
    }
    throw err;
  }
  if (serializedSize > 1232) {
    throw new Error(
      `This cNFT Merkle tree (depth ${proofAccounts.length}, canopy ${canopyDepth}) produces a ${serializedSize}-byte transaction (Solana limit is 1232 bytes).`
    );
  }

  return { tx, lastValidBlockHeight };
}
