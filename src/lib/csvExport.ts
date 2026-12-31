import { getSolscanTxUrl, type NetworkId } from '../config';

export const SWEEP_HISTORY_STORAGE_KEY = 'solbura_sweep_history_v1';
const MAX_HISTORY_RECORDS = 200;

export interface SweepHistoryRecord {
  timestampIso: string;
  network: NetworkId;
  walletAddress: string;
  txSignatures: string[];
  accountsClosed: number;
  totalReclaimedSol: number;
  userReceivedSol: number;
  solarSupportSol: number;
  referralSol: number;
  solPriceEur: number;
  mode: 'standard' | 'gasless' | 'revoke';
  isDemo?: boolean;
}

export function loadSweepHistory(): SweepHistoryRecord[] {
  try {
    const raw = localStorage.getItem(SWEEP_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SweepHistoryRecord =>
        Boolean(item) && typeof item === 'object' && !('isDemo' in item && (item as SweepHistoryRecord).isDemo)
    );
  } catch {
    return [];
  }
}

export function appendSweepHistory(
  record: SweepHistoryRecord
): SweepHistoryRecord[] {
  const existing = loadSweepHistory();
  if (record.isDemo) return existing;
  const next = [record, ...existing].slice(0, MAX_HISTORY_RECORDS);
  try {
    localStorage.setItem(SWEEP_HISTORY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

/**
 * RFC-4180 CSV escaping with formula-injection protection (blocks Excel/Sheets
 * execution when cells start with =, +, -, @, tab, or CR).
 */
export function sanitizeCsvCell(value: string | number): string {
  const raw = String(value ?? '');
  const needsFormulaGuard =
    typeof value === 'string' &&
    raw.length > 0 &&
    /^[=+\-@\t\r]/.test(raw);
  const safe = needsFormulaGuard ? `'${raw}` : raw;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function generateTaxCsv(records: SweepHistoryRecord[]): string {
  const header = [
    'Date (UTC)',
    'Network',
    'Mode',
    'Wallet',
    'Accounts Count',
    'Total Reclaimed SOL',
    'User Received SOL',
    'Voluntary Solar Support SOL',
    'Referral SOL',
    'SOL Price (EUR)',
    'Estimated Value (EUR)',
    'TX Signatures',
    'Solscan URL',
  ]
    .map(sanitizeCsvCell)
    .join(',');

  const rows = records.map((r) => {
    const estEur = r.totalReclaimedSol * r.solPriceEur;
    const txJoined = r.isDemo
      ? 'DEMO'
      : r.txSignatures.length > 0
        ? r.txSignatures.join(' | ')
        : '';
    const explorerUrl =
      r.isDemo || r.txSignatures.length === 0
        ? 'DEMO'
        : getSolscanTxUrl(r.txSignatures[0], r.network);

    return [
      r.timestampIso,
      r.network,
      r.mode,
      r.walletAddress,
      r.accountsClosed,
      r.totalReclaimedSol.toFixed(6),
      r.userReceivedSol.toFixed(6),
      r.solarSupportSol.toFixed(6),
      r.referralSol.toFixed(6),
      r.solPriceEur.toFixed(2),
      estEur.toFixed(2),
      txJoined,
      explorerUrl,
    ]
      .map(sanitizeCsvCell)
      .join(',');
  });

  return `\uFEFF${[header, ...rows].join('\r\n')}`;
}

export function downloadTaxCsv(
  records: SweepHistoryRecord[],
  filename?: string
): void {
  if (records.length === 0 || typeof document === 'undefined') return;
  const csv = generateTaxCsv(records);
  const datePart = new Date().toISOString().slice(0, 10);
  const targetName = filename ?? `solbura-tax-report-${datePart}.csv`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = targetName;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
