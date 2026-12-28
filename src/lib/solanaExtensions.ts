import { PublicKey, TransactionInstruction } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';

export const METAPLEX_TOKEN_METADATA_PROGRAM_ID = new PublicKey(
  'metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s'
);

export const OPENBOOK_V1_PROGRAM_ID = new PublicKey(
  'srmqPvymJeFKQ4zGQed1GFppgkRHL9kaELCbyksJtPX'
);

export const SERUM_V3_PROGRAM_ID = new PublicKey(
  '9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin'
);

export const OPEN_ORDERS_ACCOUNT_SIZE = 3228;

export function readU64LE(data: Uint8Array, offset: number): bigint {
  if (offset < 0 || offset + 8 > data.length) {
    throw new RangeError(`readU64LE out of bounds at ${offset}`);
  }
  const view = new DataView(data.buffer, data.byteOffset + offset, 8);
  return view.getBigUint64(0, true);
}

function readU32LE(data: Uint8Array, offset: number): number {
  const view = new DataView(data.buffer, data.byteOffset + offset, 4);
  return view.getUint32(0, true);
}

function decodeUtf8(bytes: Uint8Array): string {
  const decoder = new TextDecoder('utf-8', { fatal: false });
  return decoder.decode(bytes).replace(/\0/g, '').trim();
}

export function findMetadataPda(mint: PublicKey): PublicKey {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from('metadata'),
      METAPLEX_TOKEN_METADATA_PROGRAM_ID.toBuffer(),
      mint.toBuffer(),
    ],
    METAPLEX_TOKEN_METADATA_PROGRAM_ID
  )[0];
}

export function findMasterEditionPda(mint: PublicKey): PublicKey {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from('metadata'),
      METAPLEX_TOKEN_METADATA_PROGRAM_ID.toBuffer(),
      mint.toBuffer(),
      Buffer.from('edition'),
    ],
    METAPLEX_TOKEN_METADATA_PROGRAM_ID
  )[0];
}

export interface ParsedMetaplexMetadata {
  name: string;
  symbol: string;
  tokenStandard: number | null;
  verifiedCollectionMint: PublicKey | null;
}

/**
 * Safely parses Metaplex Token Metadata V1 accounts (key = 4) using strict bounds checks.
 * Extracts name, symbol, optional tokenStandard, and verified collection mint (needed for BurnNft).
 */
export function parseMetaplexMetadata(
  data: Uint8Array
): ParsedMetaplexMetadata | null {
  try {
    // 1 (key) + 32 (updateAuthority) + 32 (mint) + at least 4 (name len)
    if (data.length < 70 || data[0] !== 4) return null;

    let offset = 65;

    const readBorshString = (): string | null => {
      if (offset + 4 > data.length) return null;
      const len = readU32LE(data, offset);
      offset += 4;
      if (offset + len > data.length) return null;
      const str = decodeUtf8(data.subarray(offset, offset + len));
      offset += len;
      return str;
    };

    const name = readBorshString();
    const symbol = readBorshString();
    const uri = readBorshString();
    if (name === null || symbol === null || uri === null) return null;

    // seller_fee_basis_points (u16)
    if (offset + 2 > data.length) return null;
    offset += 2;

    // creators: Option<Vec<Creator>>
    if (offset + 1 > data.length) return null;
    const hasCreators = data[offset++];
    if (hasCreators === 1) {
      if (offset + 4 > data.length) return null;
      const count = readU32LE(data, offset);
      offset += 4;
      const creatorsBytes = count * 34; // 32 pubkey + 1 verified + 1 share
      if (count > 50 || offset + creatorsBytes > data.length) return null;
      offset += creatorsBytes;
    } else if (hasCreators !== 0) {
      return null;
    }

    // primary_sale_happened (bool) + is_mutable (bool)
    if (offset + 2 > data.length) return null;
    offset += 2;

    // edition_nonce: Option<u8>
    if (offset + 1 > data.length) return null;
    const hasEditionNonce = data[offset++];
    if (hasEditionNonce === 1) {
      if (offset + 1 > data.length) return null;
      offset += 1;
    } else if (hasEditionNonce !== 0) {
      return null;
    }

    // token_standard: Option<u8>
    let tokenStandard: number | null = null;
    if (offset + 1 <= data.length) {
      const hasStandard = data[offset++];
      if (hasStandard === 1 && offset + 1 <= data.length) {
        tokenStandard = data[offset++];
      }
    }

    // collection: Option<{ verified: bool, key: Pubkey }>
    let verifiedCollectionMint: PublicKey | null = null;
    if (offset + 1 <= data.length) {
      const hasCollection = data[offset++];
      if (hasCollection === 1 && offset + 33 <= data.length) {
        const verified = data[offset];
        if (verified === 1) {
          verifiedCollectionMint = new PublicKey(
            data.subarray(offset + 1, offset + 33)
          );
        }
      }
    }

    return {
      name,
      symbol,
      tokenStandard,
      verifiedCollectionMint,
    };
  } catch {
    return null;
  }
}

/**
 * Metaplex MasterEditionV2 (key = 6) or MasterEditionV1 (key = 2).
 * Only MasterEdition NFTs can be closed cleanly with BurnNft (discriminator 29).
 */
export function isSupportedMasterEdition(data: Uint8Array): boolean {
  return data.length >= 1 && (data[0] === 6 || data[0] === 2);
}

/**
 * Official Metaplex Token Metadata `BurnNft` instruction (discriminator 29).
 * Burns the NFT token, closes the token account, metadata, and master edition,
 * and refunds ~0.01 SOL rent back to `owner`.
 */
export function createMetaplexBurnNftInstruction(params: {
  metadata: PublicKey;
  owner: PublicKey;
  mint: PublicKey;
  tokenAccount: PublicKey;
  masterEdition: PublicKey;
  collectionMetadata?: PublicKey | null;
}): TransactionInstruction {
  const keys = [
    { pubkey: params.metadata, isSigner: false, isWritable: true },
    { pubkey: params.owner, isSigner: true, isWritable: true },
    { pubkey: params.mint, isSigner: false, isWritable: true },
    { pubkey: params.tokenAccount, isSigner: false, isWritable: true },
    { pubkey: params.masterEdition, isSigner: false, isWritable: true },
    { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
  ];

  if (params.collectionMetadata) {
    keys.push({
      pubkey: params.collectionMetadata,
      isSigner: false,
      isWritable: true,
    });
  }

  return new TransactionInstruction({
    programId: METAPLEX_TOKEN_METADATA_PROGRAM_ID,
    keys,
    data: Buffer.from([29]),
  });
}

export interface ParsedEmptyOpenOrders {
  market: PublicKey;
  owner: PublicKey;
}

/**
 * Verifies an OpenBook v1 / Serum v3 OpenOrders account is strictly empty
 * (initialized, openOrders flag set, zero baseTokenTotal and zero quoteTokenTotal).
 * Layout (after 5-byte "serum" padding):
 * - [5..13]: accountFlags (u64 LE) — bit 0 (1) = Initialized, bit 2 (4) = OpenOrders
 * - [13..45]: market Pubkey
 * - [45..77]: owner Pubkey
 * - [85..93]: baseTokenTotal (u64 LE)
 * - [101..109]: quoteTokenTotal (u64 LE)
 */
export function parseEmptyOpenOrders(
  data: Uint8Array
): ParsedEmptyOpenOrders | null {
  try {
    if (data.length < 109) return null;
    const accountFlags = readU64LE(data, 5);
    if ((accountFlags & 1n) !== 1n || (accountFlags & 4n) !== 4n) {
      return null;
    }
    const baseTokenTotal = readU64LE(data, 85);
    const quoteTokenTotal = readU64LE(data, 101);
    if (baseTokenTotal !== 0n || quoteTokenTotal !== 0n) {
      return null;
    }
    return {
      market: new PublicKey(data.subarray(13, 45)),
      owner: new PublicKey(data.subarray(45, 77)),
    };
  } catch {
    return null;
  }
}

/**
 * Official OpenBook v1 / Serum v3 `CloseOpenOrders` instruction.
 * Data: version (u8 = 0) + instruction index (u32 LE = 14).
 * Refunds ~0.0233 SOL rent to `destination`.
 */
export function createCloseOpenOrdersInstruction(params: {
  programId: PublicKey;
  openOrders: PublicKey;
  owner: PublicKey;
  destination: PublicKey;
  market: PublicKey;
}): TransactionInstruction {
  return new TransactionInstruction({
    programId: params.programId,
    keys: [
      { pubkey: params.openOrders, isSigner: false, isWritable: true },
      { pubkey: params.owner, isSigner: true, isWritable: false },
      { pubkey: params.destination, isSigner: false, isWritable: true },
      { pubkey: params.market, isSigner: false, isWritable: false },
    ],
    data: Buffer.from([0, 14, 0, 0, 0]),
  });
}

/**
 * Groups sweepable accounts into safe transaction chunks under Solana's 1232-byte limit.
 * NFT BurnNft uses weight 2 (6-7 account keys per instruction), SPL & OpenOrders use weight 1.
 */
export function chunkSweepAccounts<T extends { kind?: string }>(
  items: T[],
  maxWeight = 8
): T[][] {
  const chunks: T[][] = [];
  let current: T[] = [];
  let currentWeight = 0;

  for (const item of items) {
    const weight = item.kind === 'nft' ? 2 : 1;
    if (current.length > 0 && currentWeight + weight > maxWeight) {
      chunks.push(current);
      current = [];
      currentWeight = 0;
    }
    current.push(item);
    currentWeight += weight;
  }

  if (current.length > 0) {
    chunks.push(current);
  }
  return chunks;
}
