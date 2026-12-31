import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Loader2, Sparkles, Wallet, Zap } from 'lucide-react';
import {
  ConnectionProvider,
  WalletProvider,
  useConnection,
  useWallet,
} from '@solana/wallet-adapter-react';
import {
  WalletModalProvider,
  useWalletModal,
} from '@solana/wallet-adapter-react-ui';
import { PublicKey, LAMPORTS_PER_SOL, Transaction, VersionedTransaction } from '@solana/web3.js';
import {
  CUSTOM_RPC_STORAGE_KEY,
  DEFAULT_SOL_PRICE_EUR,
  MAX_ACCOUNTS_PER_TX,
  REFERRER_STORAGE_KEY,
  TREASURY_ADDRESS,
  eurToSolarWatts,
  getProjectStage,
  getRpcEndpoint,
  type NetworkId,
} from './config';
import {
  detectInitialLanguage,
  getTranslations,
  saveLanguage,
  type Lang,
} from './i18n';
import {
  DEMO_TOKENS,
  buildRevokeTransactions,
  buildSweepTransactions,
  computeReferralLamports,
  confirmTransactionHttp,
  fetchOnChainTreasurySweeps,
  fetchSolPriceEur,
  getTreasuryBalanceSol,
  isValidSolanaAddress,
  scanWalletTokens,
  sendAndConfirmTransactionHttp,
  shortenAddress,
  simulateSweepTransaction,
  type ScannedTokenAccount,
} from './lib/solana';
import { chunkSweepAccounts } from './lib/solanaExtensions';
import {
  DEMO_CNFTS,
  buildBurnCnftTransaction,
  scanCompressedNfts,
  type ScannedCnft,
} from './lib/cnft';
import { fetchJupiterDustQuote, fetchJupiterSwapTx } from './lib/jupiter';
import {
  appendSweepHistory,
  downloadTaxCsv,
  loadSweepHistory,
  type SweepHistoryRecord,
} from './lib/csvExport';
import {
  addLeaderboardEntry,
  loadLeaderboard,
  loadProfile,
  mergeOnChainEntries,
  normalizeSocialHandle,
  saveProfile,
  type LeaderboardEntry,
  type UserProfile,
} from './lib/profile';
import { Header, type AppPage } from './components/Header';
import { DirectDonationsCard } from './components/DirectDonationsCard';
import { getVisionTranslations } from './locales/vision';
import { getDonationsTranslations } from './locales/donations';
import {
  fetchMultiChainTreasuryBalances,
  type MultiChainBalances,
} from './lib/multichain';
import { HeroBanner, TreasuryProgress } from './components/TreasuryProgress';
import {
  MobileWalletConnectBar,
  MobileWalletConnectModal,
} from './components/MobileWalletConnectBar';
import { isExternalMobileBrowser } from './lib/mobileWallet';
import { WalletScanner } from './components/WalletScanner';
import {
  SplitAndSweepPanel,
  type GaslessStatus,
} from './components/SplitAndSweepPanel';
import { SupporterProfileCard } from './components/SupporterProfileCard';
import { ReferralCard } from './components/ReferralCard';
import { Leaderboard } from './components/Leaderboard';
import { HowItWorks } from './components/HowItWorks';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import type { SweepResult } from './components/ShareCardModal';

const VisionRoadmapPage = lazy(() =>
  import('./components/VisionRoadmapPage').then((m) => ({
    default: m.VisionRoadmapPage,
  }))
);
const DevnetLab = lazy(() =>
  import('./components/DevnetLab').then((m) => ({
    default: m.DevnetLab,
  }))
);
const ShareCardModal = lazy(() =>
  import('./components/ShareCardModal').then((m) => ({
    default: m.ShareCardModal,
  }))
);
const ReferralShareModal = lazy(() =>
  import('./components/ReferralShareModal').then((m) => ({
    default: m.ReferralShareModal,
  }))
);

function SolarSweepApp({
  lang,
  onChangeLang,
  network,
  onChangeNetwork,
  showDevnetToggle,
  customMainnetRpc,
  onSaveCustomMainnetRpc,
}: {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  network: NetworkId;
  onChangeNetwork: (net: NetworkId) => void;
  showDevnetToggle: boolean;
  customMainnetRpc: string;
  onSaveCustomMainnetRpc: (url: string) => void;
}) {
  const t = getTranslations(lang);
  const visionText = getVisionTranslations(lang);
  const donationsText = getDonationsTranslations(lang);
  const [multiChainBalances, setMultiChainBalances] =
    useState<MultiChainBalances | null>(null);

  useEffect(() => {
    if (network !== 'mainnet') {
      return;
    }
    let cancelled = false;
    fetchMultiChainTreasuryBalances().then((res) => {
      if (!cancelled) setMultiChainBalances(res);
    });
    return () => {
      cancelled = true;
    };
  }, [network]);

  const extraTreasuryEur =
    network === 'mainnet' ? (multiChainBalances?.totalExtraEur ?? 0) : 0;

  const handleJumpToDonations = useCallback(() => {
    const el = document.getElementById('direct-donations');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);
  const [activePage, setActivePage] = useState<AppPage>(() => {
    if (typeof window === 'undefined') return 'sweep';
    const params = new URLSearchParams(window.location.search);
    if (
      window.location.pathname === '/vision' ||
      window.location.hash === '#vision' ||
      params.get('page') === 'vision'
    ) {
      return 'vision';
    }
    return 'sweep';
  });

  useEffect(() => {
    const syncRoute = () => {
      const params = new URLSearchParams(window.location.search);
      const isVision =
        window.location.pathname === '/vision' ||
        window.location.hash === '#vision' ||
        params.get('page') === 'vision';
      setActivePage(isVision ? 'vision' : 'sweep');
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const handleNavigate = useCallback((page: AppPage) => {
    setActivePage(page);
    if (typeof window !== 'undefined') {
      const nextUrl =
        page === 'vision'
          ? `/vision${window.location.search}`
          : `/${window.location.search}`;
      window.history.pushState(null, '', nextUrl);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);
  const { connection } = useConnection();
  const { publicKey, sendTransaction, signTransaction } = useWallet();
  const { setVisible: setWalletModalVisible } = useWalletModal();
  const [mobileConnectModalOpen, setMobileConnectModalOpen] = useState(false);

  const handleRequestConnect = useCallback(() => {
    if (isExternalMobileBrowser()) {
      setMobileConnectModalOpen(true);
    } else {
      setWalletModalVisible(true);
    }
  }, [setWalletModalVisible]);

  const [solPriceEur, setSolPriceEur] = useState(DEFAULT_SOL_PRICE_EUR);
  const [treasuryBalanceSol, setTreasuryBalanceSol] = useState(0);
  const [demoBonusSol, setDemoBonusSol] = useState(0);
  const projectStage = getProjectStage(
    (treasuryBalanceSol + demoBonusSol) * solPriceEur + extraTreasuryEur
  );

  const [addressInput, setAddressInput] = useState('');
  const [scannedAddress, setScannedAddress] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<ScannedTokenAccount[]>([]);
  const [selectedAddresses, setSelectedAddresses] = useState<Set<string>>(new Set());
  const [cnfts, setCnfts] = useState<ScannedCnft[]>([]);
  const [burningCnftId, setBurningCnftId] = useState<string | null>(null);
  const [cnftBurnError, setCnftBurnError] = useState<string | null>(null);
  const [cnftBurnSuccessId, setCnftBurnSuccessId] = useState<string | null>(null);
  const [swappingMint, setSwappingMint] = useState<string | null>(null);
  const [swapError, setSwapError] = useState<string | null>(null);
  const [swapSuccessSig, setSwapSuccessSig] = useState<string | null>(null);
  const [safetyMode, setSafetyMode] = useState<'safe' | 'pro'>('safe');
  const [ledgerMode, setLedgerMode] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);
  const [revokeError, setRevokeError] = useState<string | null>(null);
  const [revokeSuccessSig, setRevokeSuccessSig] = useState<string | null>(null);
  const [sweepHistory, setSweepHistory] = useState<SweepHistoryRecord[]>(() =>
    loadSweepHistory()
  );
  const [sessionDemoHistory, setSessionDemoHistory] = useState<
    SweepHistoryRecord[]
  >([]);
  const effectiveMaxAccountsPerTx = ledgerMode ? 4 : MAX_ACCOUNTS_PER_TX;

  const [splitPercent, setSplitPercent] = useState(25);
  const [isSweeping, setIsSweeping] = useState(false);
  const [txSignatures, setTxSignatures] = useState<string[]>([]);
  const [sweepError, setSweepError] = useState<string | null>(null);
  const [shareResult, setShareResult] = useState<SweepResult | null>(null);
  const [shareProfileOverride, setShareProfileOverride] =
    useState<UserProfile | null>(null);
  const [referralModalData, setReferralModalData] = useState<{
    link: string;
    address: string;
  } | null>(null);

  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() =>
    loadLeaderboard()
  );
  const [referrerAddress, setReferrerAddress] = useState<string>(() => {
    try {
      const urlRef = new URLSearchParams(window.location.search).get('ref')?.trim();
      if (urlRef && isValidSolanaAddress(urlRef)) {
        localStorage.setItem(REFERRER_STORAGE_KEY, urlRef);
        return urlRef;
      }
      return localStorage.getItem(REFERRER_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });

  const handleChangeReferrer = useCallback((addr: string) => {
    const trimmed = addr.trim();
    setReferrerAddress(trimmed);
    try {
      if (trimmed && isValidSolanaAddress(trimmed)) {
        localStorage.setItem(REFERRER_STORAGE_KEY, trimmed);
      } else if (!trimmed) {
        localStorage.removeItem(REFERRER_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);
  const [isSyncingOnChain, setIsSyncingOnChain] = useState(false);

  const syncOnChainLeaderboard = useCallback(async () => {
    if (network !== 'mainnet') return;
    setIsSyncingOnChain(true);
    try {
      const chainEntries = await fetchOnChainTreasurySweeps(
        connection,
        TREASURY_ADDRESS,
        solPriceEur,
        25
      );
      if (chainEntries.length > 0) {
        setLeaderboard((prev) => mergeOnChainEntries(prev, chainEntries));
      }
    } finally {
      setIsSyncingOnChain(false);
    }
  }, [connection, network, solPriceEur]);

  useEffect(() => {
    syncOnChainLeaderboard();
  }, [syncOnChainLeaderboard]);

  const handleOpenCertificate = (entry: LeaderboardEntry) => {
    const solarSol = entry.solarSol ?? entry.totalSol;
    const totalSol = entry.totalSol > 0 ? entry.totalSol : solarSol;
    const userSol = Math.max(0, totalSol - solarSol);
    const splitPct =
      entry.splitPercent ??
      (totalSol > 0 ? Math.round((solarSol / totalSol) * 100) : 100);

    // Use the entry's saved identity if customized; otherwise fall back to user's current profile inputs
    const hasCustomEntryName =
      entry.username && !entry.username.includes('...');
    setShareProfileOverride({
      username: hasCustomEntryName
        ? entry.username
        : profile.username.trim() || entry.username,
      xHandle: entry.xHandle || profile.xHandle || '',
      tiktokHandle: entry.tiktokHandle || profile.tiktokHandle || '',
      instagramHandle: entry.instagramHandle || profile.instagramHandle || '',
    });

    setShareResult({
      accountsCount: entry.accountsSwept,
      totalSol,
      userSol,
      solarSol,
      wattsFunded: entry.wattsFunded,
      splitPercent: splitPct,
      isDemo: Boolean(entry.isDemo),
      txSignatures: entry.txSignatures ?? [],
    });
  };
  const [relayerStatus, setRelayerStatus] = useState<GaslessStatus | null>(null);
  const [sweepStatusText, setSweepStatusText] = useState<string | null>(null);
  const [connectedBalanceLamports, setConnectedBalanceLamports] = useState(0);
  const [includeLeftoverSol, setIncludeLeftoverSol] = useState(false);

  const refreshConnectedBalance = useCallback(async () => {
    if (!publicKey) {
      setConnectedBalanceLamports(0);
      return;
    }
    try {
      const lamports = await connection.getBalance(publicKey, 'confirmed');
      setConnectedBalanceLamports(lamports);
    } catch {
      setConnectedBalanceLamports(0);
    }
  }, [connection, publicKey]);

  useEffect(() => {
    setIncludeLeftoverSol(false);
    refreshConnectedBalance();
  }, [refreshConnectedBalance]);

  const refreshRelayerStatus = useCallback(async () => {
    if (network !== 'mainnet') {
      setRelayerStatus(null);
      return;
    }
    try {
      const res = await fetch('/api/gasless-sweep');
      if (!res.ok) return;
      const data = (await res.json()) as GaslessStatus;
      setRelayerStatus(data);
    } catch {
      // ignore status check errors
    }
  }, [network]);

  useEffect(() => {
    refreshRelayerStatus();
  }, [refreshRelayerStatus]);

  const handleChangeProfile = (next: UserProfile) => {
    setProfile(next);
    saveProfile(next);
  };

  const recordLeaderboardEntry = (params: {
    wattsFunded: number;
    accountsSwept: number;
    totalSol: number;
    walletAddress: string;
    isDemo: boolean;
  }) => {
    const cleanName =
      profile.username.trim() ||
      (params.isDemo ? 'DemoSupporter' : shortenAddress(params.walletAddress, 4));
    const entry: LeaderboardEntry = {
      id: `sweep-${Date.now()}`,
      username: cleanName,
      walletShort: params.isDemo
        ? 'Demo...Wa11'
        : shortenAddress(params.walletAddress, 4),
      wattsFunded: params.wattsFunded,
      accountsSwept: params.accountsSwept,
      totalSol: params.totalSol,
      xHandle: normalizeSocialHandle(profile.xHandle) || undefined,
      tiktokHandle: normalizeSocialHandle(profile.tiktokHandle) || undefined,
      instagramHandle:
        normalizeSocialHandle(profile.instagramHandle) || undefined,
      isDemo: params.isDemo,
      timestamp: Date.now(),
    };
    setLeaderboard((prev) => addLeaderboardEntry(prev, entry));
  };

  const refreshTreasury = useCallback(async () => {
    const bal = await getTreasuryBalanceSol(connection, TREASURY_ADDRESS);
    setTreasuryBalanceSol(bal);
  }, [connection]);

  useEffect(() => {
    refreshTreasury();
    fetchSolPriceEur(DEFAULT_SOL_PRICE_EUR).then(setSolPriceEur);
  }, [refreshTreasury]);

  const handleScan = useCallback(
    async (overrideAddress?: string) => {
      const target = (overrideAddress ?? addressInput).trim();
      setScanError(null);
      setSweepError(null);
      setTxSignatures([]);

      if (!target || !isValidSolanaAddress(target)) {
        setScanError(t.invalidAddressError);
        return;
      }

      setIsDemoMode(false);
      setIsScanning(true);
      setScannedAddress(target);
      if (overrideAddress) setAddressInput(overrideAddress);

      try {
        const rpcUrl = getRpcEndpoint(network, customMainnetRpc);
        const [found, foundCnfts] = await Promise.all([
          scanWalletTokens(connection, target),
          network === 'mainnet'
            ? scanCompressedNfts(rpcUrl, target)
            : Promise.resolve<ScannedCnft[]>([]),
        ]);
        setAccounts(found);
        setCnfts(foundCnfts);
        // Safe default: auto-select empty accounts only (exclude frozen/uncloseable/protected)
        const emptySet = new Set(
          found
            .filter((a) => a.isEmpty && !a.isProtected && !a.isFrozen)
            .map((a) => a.address)
        );
        setSelectedAddresses(emptySet);
      } catch (err) {
        console.error(err);
        const detail =
          err instanceof Error && err.message
            ? ` (${err.message.slice(0, 140)})`
            : '';
        setScanError(`${t.scanError}${detail}`);
        setAccounts([]);
        setCnfts([]);
        setSelectedAddresses(new Set());
      } finally {
        setIsScanning(false);
      }
    },
    [
      addressInput,
      connection,
      network,
      customMainnetRpc,
      t.invalidAddressError,
      t.scanError,
    ]
  );

  // Auto-scan when a real wallet connects
  useEffect(() => {
    if (publicKey) {
      const addr = publicKey.toBase58();
      handleScan(addr);
    }
    // Only trigger when connected publicKey identity or network changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicKey?.toBase58(), network]);

  const handleLoadDemo = () => {
    setIsDemoMode(true);
    setScanError(null);
    setSweepError(null);
    setRevokeError(null);
    setRevokeSuccessSig(null);
    setCnftBurnError(null);
    setCnftBurnSuccessId(null);
    setSwapError(null);
    setSwapSuccessSig(null);
    setTxSignatures([]);
    setScannedAddress('DemoWallet');
    setAddressInput('');
    setSafetyMode('safe');
    setAccounts(DEMO_TOKENS);
    setCnfts(DEMO_CNFTS);
    // Start in Safe Mode (empty accounts & empty OpenOrders only; Pro Mode unlocks burn & NFTs)
    setSelectedAddresses(
      new Set(
        DEMO_TOKENS.filter(
          (a) => a.isEmpty && !a.isProtected && !a.isFrozen
        ).map((a) => a.address)
      )
    );
  };

  const handleExitDemo = useCallback(() => {
    setIsDemoMode(false);
    setDemoBonusSol(0);
    setScanError(null);
    setSweepError(null);
    setTxSignatures([]);
    setAccounts([]);
    setCnfts([]);
    setCnftBurnError(null);
    setCnftBurnSuccessId(null);
    setSwapError(null);
    setSwapSuccessSig(null);
    setSelectedAddresses(new Set());
    setScannedAddress(null);
    setAddressInput('');
    if (publicKey) {
      handleScan(publicKey.toBase58());
    }
  }, [publicKey, handleScan]);

  const handleToggleSelect = (address: string) => {
    const target = accounts.find((a) => a.address === address);
    if (!target || target.isFrozen) return;
    const isSelecting = !selectedAddresses.has(address);
    if (isSelecting && !target.isEmpty && safetyMode === 'safe') {
      setSafetyMode('pro');
    }
    setSelectedAddresses((prev) => {
      const next = new Set(prev);
      if (next.has(address)) next.delete(address);
      else next.add(address);
      return next;
    });
  };

  const handleSelectEmptyOnly = () => {
    setSafetyMode('safe');
    setSelectedAddresses(
      new Set(
        accounts
          .filter((a) => a.isEmpty && !a.isProtected && !a.isFrozen)
          .map((a) => a.address)
      )
    );
  };

  const handleChangeSafetyMode = (nextMode: 'safe' | 'pro') => {
    setSafetyMode(nextMode);
    if (nextMode === 'safe') {
      // Guarantee 0% chance of burning non-empty tokens or NFTs in Safe Mode
      setSelectedAddresses(
        (prev) =>
          new Set(
            accounts
              .filter(
                (a) =>
                  prev.has(a.address) &&
                  a.isEmpty &&
                  !a.isProtected &&
                  !a.isFrozen
              )
              .map((a) => a.address)
          )
      );
    }
  };

  const handleSelectAllUnprotected = () => {
    const targets = accounts.filter(
      (a) => !a.isProtected && !a.isFrozen && a.kind !== 'nft'
    );
    if (targets.some((a) => !a.isEmpty)) {
      setSafetyMode('pro');
    }
    setSelectedAddresses(new Set(targets.map((a) => a.address)));
  };

  const handleRevokeApprovals = async (targets: ScannedTokenAccount[]) => {
    const withDelegate = targets.filter((a) => Boolean(a.delegate));
    if (withDelegate.length === 0) return;
    setRevokeError(null);
    setRevokeSuccessSig(null);

    if (isDemoMode) {
      setIsRevoking(true);
      await new Promise((resolve) => setTimeout(resolve, 600));
      const targetSet = new Set(withDelegate.map((a) => a.address));
      setAccounts((prev) =>
        prev.map((a) =>
          targetSet.has(a.address)
            ? { ...a, delegate: null, delegatedAmountRaw: 0n, delegatedUiAmount: 0 }
            : a
        )
      );
      setSessionDemoHistory((prev) => [
        {
          timestampIso: new Date().toISOString(),
          network,
          walletAddress: 'DemoWallet',
          txSignatures: ['DEMO-REVOKE'],
          accountsClosed: withDelegate.length,
          totalReclaimedSol: 0,
          userReceivedSol: 0,
          solarSupportSol: 0,
          referralSol: 0,
          solPriceEur,
          mode: 'revoke',
          isDemo: true,
        },
        ...prev,
      ]);
      setRevokeSuccessSig('DEMO-REVOKED');
      setIsRevoking(false);
      return;
    }

    if (!publicKey) {
      handleRequestConnect();
      return;
    }

    setIsRevoking(true);
    try {
      const bal = await connection.getBalance(publicKey, 'confirmed');
      if (bal < 10_000) {
        setRevokeError(
          `${t.insufficientGasError} (${(bal / LAMPORTS_PER_SOL).toFixed(5)} SOL)`
        );
        return;
      }
      const { blockhash, lastValidBlockHeight } =
        await connection.getLatestBlockhash('confirmed');
      const useDirectRpcBroadcast =
        network === 'mainnet' && Boolean(customMainnetRpc.trim());
      const revokeTxs = buildRevokeTransactions({
        owner: publicKey,
        accounts: withDelegate,
        blockhash,
        maxAccountsPerTx: effectiveMaxAccountsPerTx,
        includeComputeBudget: useDirectRpcBroadcast,
      });

      for (const tx of revokeTxs) {
        const simErr = await simulateSweepTransaction(connection, tx);
        if (simErr) {
          setRevokeError(`${t.simulationFailedPrefix} ${simErr}`);
          return;
        }
      }

      const sigs: string[] = [];
      for (const tx of revokeTxs) {
        const sig = await sendAndConfirmTransactionHttp({
          connection,
          tx,
          lastValidBlockHeight,
          signTransaction,
          sendTransaction,
          useCustomRpcBroadcast: useDirectRpcBroadcast,
        });
        sigs.push(sig);
      }

      setRevokeSuccessSig(sigs[0] ?? 'OK');
      setSweepHistory(
        appendSweepHistory({
          timestampIso: new Date().toISOString(),
          network,
          walletAddress: publicKey.toBase58(),
          txSignatures: sigs,
          accountsClosed: withDelegate.length,
          totalReclaimedSol: 0,
          userReceivedSol: 0,
          solarSupportSol: 0,
          referralSol: 0,
          solPriceEur,
          mode: 'revoke',
        })
      );
      await handleScan(publicKey.toBase58());
    } catch (err) {
      console.error(err);
      setRevokeError(err instanceof Error ? err.message : 'Revoke rejected');
    } finally {
      setIsRevoking(false);
    }
  };

  const handleSwapDustToSol = async (acc: ScannedTokenAccount) => {
    setSwapError(null);
    setSwapSuccessSig(null);
    if (isDemoMode) {
      setSwappingMint(acc.mint);
      await new Promise((resolve) => setTimeout(resolve, 650));
      setAccounts((prev) =>
        prev.map((a) =>
          a.address === acc.address
            ? {
                ...a,
                amountRaw: 0n,
                uiAmount: 0,
                isEmpty: true,
                usdValue: 0,
                isHighValueProtected: false,
                isProtected: false,
              }
            : a
        )
      );
      setSwapSuccessSig('DEMO-SWAP');
      setSwappingMint(null);
      return;
    }

    if (!publicKey) {
      handleRequestConnect();
      return;
    }

    setSwappingMint(acc.mint);
    try {
      const quote = await fetchJupiterDustQuote({
        inputMint: acc.mint,
        amountRaw: acc.amountRaw,
        slippageBps: 150,
      });
      const swapTxBase64 = await fetchJupiterSwapTx({
        quoteResponse: quote,
        userPublicKey: publicKey.toBase58(),
      });
      const binary = atob(swapTxBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const vtx = VersionedTransaction.deserialize(bytes);
      const { lastValidBlockHeight } =
        await connection.getLatestBlockhash('confirmed');
      let sig: string;
      if (
        network === 'mainnet' &&
        Boolean(customMainnetRpc.trim()) &&
        signTransaction
      ) {
        const signed = await signTransaction(vtx);
        const rawTx = signed.serialize();
        sig = await connection.sendRawTransaction(rawTx, {
          skipPreflight: false,
          preflightCommitment: 'confirmed',
          maxRetries: 0,
        });
        await confirmTransactionHttp(
          connection,
          sig,
          lastValidBlockHeight,
          60_000,
          rawTx
        );
      } else {
        sig = await sendTransaction(vtx, connection, {
          preflightCommitment: 'confirmed',
          maxRetries: 5,
        });
        await confirmTransactionHttp(connection, sig, lastValidBlockHeight);
      }
      setSwapSuccessSig(sig);
      await handleScan(publicKey.toBase58());
    } catch (err) {
      console.error(err);
      setSwapError(err instanceof Error ? err.message : 'Jupiter swap failed');
    } finally {
      setSwappingMint(null);
    }
  };

  const handleBurnCnft = async (cnft: ScannedCnft) => {
    setCnftBurnError(null);
    setCnftBurnSuccessId(null);
    if (isDemoMode) {
      setBurningCnftId(cnft.id);
      await new Promise((resolve) => setTimeout(resolve, 600));
      setCnfts((prev) => prev.filter((c) => c.id !== cnft.id));
      setCnftBurnSuccessId(cnft.id);
      setBurningCnftId(null);
      return;
    }

    if (!publicKey) {
      handleRequestConnect();
      return;
    }

    setBurningCnftId(cnft.id);
    try {
      const rpcUrl = getRpcEndpoint(network, customMainnetRpc);
      const { tx, lastValidBlockHeight } = await buildBurnCnftTransaction({
        rpcEndpoint: rpcUrl,
        connection,
        owner: publicKey,
        cnft,
      });
      const simErr = await simulateSweepTransaction(connection, tx);
      if (simErr) {
        setCnftBurnError(`${t.simulationFailedPrefix} ${simErr}`);
        return;
      }
      const sig = await sendAndConfirmTransactionHttp({
        connection,
        tx,
        lastValidBlockHeight,
        signTransaction,
        sendTransaction,
        useCustomRpcBroadcast:
          network === 'mainnet' && Boolean(customMainnetRpc.trim()),
      });
      setCnfts((prev) => prev.filter((c) => c.id !== cnft.id));
      setCnftBurnSuccessId(sig);
    } catch (err) {
      console.error(err);
      setCnftBurnError(err instanceof Error ? err.message : 'cNFT burn failed');
    } finally {
      setBurningCnftId(null);
    }
  };

  const activeHistory = isDemoMode ? sessionDemoHistory : sweepHistory;
  const handleExportTaxCsv = () => {
    downloadTaxCsv(activeHistory);
  };

  const handleClearSelection = () => {
    setSelectedAddresses(new Set());
  };

  const selectedAccounts = useMemo(
    () => accounts.filter((a) => selectedAddresses.has(a.address)),
    [accounts, selectedAddresses]
  );

  const connectedAddress = publicKey?.toBase58() ?? null;
  const isWrongWallet =
    !isDemoMode &&
    Boolean(connectedAddress) &&
    Boolean(scannedAddress) &&
    connectedAddress !== scannedAddress;

  // Compute safe optional leftover native SOL dust (<= 0.05 SOL only, unchecked by default)
  const sweepableLeftoverLamports = useMemo(() => {
    if (isDemoMode || !publicKey) return 0;
    if (connectedBalanceLamports <= 0 || connectedBalanceLamports > 50_000_000) {
      return 0;
    }
    if (network === 'mainnet' && relayerStatus?.ready && splitPercent === 100) {
      return connectedBalanceLamports;
    }
    return Math.max(0, connectedBalanceLamports - 950_000);
  }, [
    isDemoMode,
    publicKey,
    connectedBalanceLamports,
    network,
    relayerStatus?.ready,
    splitPercent,
  ]);

  // Validated non-self, non-treasury referrer address
  const effectiveReferrer = useMemo(() => {
    const trimmed = referrerAddress.trim();
    if (!trimmed || !isValidSolanaAddress(trimmed)) return null;
    if (publicKey && trimmed === publicKey.toBase58()) return null;
    if (trimmed === TREASURY_ADDRESS) return null;
    return trimmed;
  }, [referrerAddress, publicKey]);

  const previewReferralLamports = useMemo(() => {
    if (!effectiveReferrer || selectedAccounts.length === 0) return 0;
    const totalLamports = selectedAccounts.reduce((sum, a) => sum + a.lamports, 0);
    const baseSolarLamports = Math.floor((totalLamports * splitPercent) / 100);
    const extraLamports =
      !isDemoMode && includeLeftoverSol && sweepableLeftoverLamports > 0
        ? sweepableLeftoverLamports
        : 0;
    return computeReferralLamports(baseSolarLamports + extraLamports, solPriceEur);
  }, [
    effectiveReferrer,
    selectedAccounts,
    splitPercent,
    isDemoMode,
    includeLeftoverSol,
    sweepableLeftoverLamports,
    solPriceEur,
  ]);

  const stickyBreakdown = useMemo(() => {
    const totalLamports = selectedAccounts.reduce((s, a) => s + a.lamports, 0);
    const baseSolarLamports = Math.floor((totalLamports * splitPercent) / 100);
    const userLamports = totalLamports - baseSolarLamports;
    const extraSolarLamports =
      !isDemoMode && includeLeftoverSol && sweepableLeftoverLamports > 0
        ? sweepableLeftoverLamports
        : 0;
    const solarLamports = baseSolarLamports + extraSolarLamports;
    const appliedReferralLamports =
      effectiveReferrer && previewReferralLamports > 0
        ? previewReferralLamports
        : 0;
    const netSolarLamports = Math.max(0, solarLamports - appliedReferralLamports);
    return {
      totalSol: totalLamports / LAMPORTS_PER_SOL,
      solarSol: netSolarLamports / LAMPORTS_PER_SOL,
      userSol: userLamports / LAMPORTS_PER_SOL,
      referralSol: appliedReferralLamports / LAMPORTS_PER_SOL,
    };
  }, [
    selectedAccounts,
    splitPercent,
    isDemoMode,
    includeLeftoverSol,
    sweepableLeftoverLamports,
    effectiveReferrer,
    previewReferralLamports,
  ]);

  const handleSweep = async () => {
    if (selectedAccounts.length === 0) return;
    setSweepError(null);
    setTxSignatures([]);

    const totalLamports = selectedAccounts.reduce((sum, a) => sum + a.lamports, 0);
    const totalSol = totalLamports / LAMPORTS_PER_SOL;
    const baseSolarLamports = Math.floor((totalLamports * splitPercent) / 100);
    const extraSolarLamports =
      !isDemoMode && includeLeftoverSol && sweepableLeftoverLamports > 0
        ? sweepableLeftoverLamports
        : 0;
    const solarLamports = baseSolarLamports + extraSolarLamports;
    const solarSol = solarLamports / LAMPORTS_PER_SOL;
    const userSol = (totalLamports - baseSolarLamports) / LAMPORTS_PER_SOL;
    const wattsFunded = eurToSolarWatts(solarSol * solPriceEur);

    // Demo Mode simulation (does not add fake entries to the real leaderboard)
    if (isDemoMode) {
      setIsSweeping(true);
      await new Promise((resolve) => setTimeout(resolve, 900));
      setIsSweeping(false);
      setDemoBonusSol((prev) => prev + solarSol);
      setSessionDemoHistory((prev) => [
        {
          timestampIso: new Date().toISOString(),
          network,
          walletAddress: 'DemoWallet',
          txSignatures: ['DEMO'],
          accountsClosed: selectedAccounts.length,
          totalReclaimedSol: totalSol,
          userReceivedSol: userSol,
          solarSupportSol: solarSol,
          referralSol: 0,
          solPriceEur,
          mode: 'standard',
          isDemo: true,
        },
        ...prev,
      ]);
      setShareResult({
        accountsCount: selectedAccounts.length,
        totalSol,
        userSol,
        solarSol,
        wattsFunded,
        splitPercent,
        isDemo: true,
        txSignatures: [],
      });
      return;
    }

    // Real on-chain execution (Devnet or Mainnet)
    if (!publicKey) {
      handleRequestConnect();
      return;
    }

    setIsSweeping(true);
    setSweepStatusText(t.ctaSweeping);
    const confirmedSigs: string[] = [];

    try {
      // Check native SOL balance upfront for gas fee
      const nativeBalanceLamports = await connection.getBalance(
        publicKey,
        'confirmed'
      );

      const hasStakeAccountSelected = selectedAccounts.some(
        (a) => a.kind === 'stake'
      );
      const useGaslessFlow =
        network === 'mainnet' &&
        !hasStakeAccountSelected &&
        (nativeBalanceLamports < 20_000 ||
          (extraSolarLamports > 0 &&
            Boolean(relayerStatus?.ready) &&
            splitPercent === 100 &&
            nativeBalanceLamports <= 50_000_000));

      if (useGaslessFlow) {
        if (!signTransaction) {
          setSweepError(t.gaslessSignRequiredError);
          return;
        }

        const gaslessChunks = chunkSweepAccounts(
          selectedAccounts,
          effectiveMaxAccountsPerTx
        );
        for (let i = 0; i < gaslessChunks.length; i++) {
          const chunk = gaslessChunks[i];
          setSweepStatusText(t.sweepStagePreparing);
          const resp = await fetch('/api/gasless-sweep', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              owner: publicKey.toBase58(),
              accountAddresses: chunk.map((a) => a.address),
              splitPercent,
              includeLeftoverSol: i === 0 && extraSolarLamports > 0,
              referrerAddress:
                i === 0 && effectiveReferrer ? effectiveReferrer : undefined,
            }),
          });
          const data = (await resp.json()) as {
            ok?: boolean;
            error?: string;
            errorCode?: string;
            relayerAddress?: string;
            transactionBase64?: string;
            lastValidBlockHeight?: number;
          };

          if (!resp.ok || !data.ok || !data.transactionBase64) {
            if (
              data.errorCode === 'RELAYER_UNFUNDED' ||
              data.errorCode === 'RELAYER_DISABLED'
            ) {
              const curSol = (nativeBalanceLamports / LAMPORTS_PER_SOL).toFixed(5);
              setSweepError(`${t.insufficientGasError} (${curSol} SOL)`);
            } else {
              setSweepError(data.error || 'Gasless relayer failed');
            }
            return;
          }

          const binary = atob(data.transactionBase64);
          const bytes = new Uint8Array(binary.length);
          for (let j = 0; j < binary.length; j++) {
            bytes[j] = binary.charCodeAt(j);
          }
          const partiallySignedTx = Transaction.from(bytes);

          // User adds the second signature (owner authority); relayer's feePayer signature is already attached
          setSweepStatusText(t.sweepStageSigning);
          const fullySignedTx = await signTransaction(partiallySignedTx);
          setSweepStatusText(t.sweepStageConfirming);
          const rawTx = fullySignedTx.serialize();
          const sig = await connection.sendRawTransaction(rawTx, {
            skipPreflight: false,
            preflightCommitment: 'confirmed',
            maxRetries: 0,
          });
          await confirmTransactionHttp(
            connection,
            sig,
            data.lastValidBlockHeight ?? 0,
            60_000,
            rawTx
          );
          confirmedSigs.push(sig);
        }

        await refreshRelayerStatus();
      } else {
        if (nativeBalanceLamports < 15_000) {
          const curSol = (nativeBalanceLamports / LAMPORTS_PER_SOL).toFixed(5);
          setSweepError(`${t.insufficientGasError} (${curSol} SOL)`);
          return;
        }

        const treasuryPk = new PublicKey(TREASURY_ADDRESS);
        const { blockhash, lastValidBlockHeight } =
          await connection.getLatestBlockhash('confirmed');

        // On Mainnet, `/api/solana-mainnet` is backed by a dedicated staked RPC (Helius),
        // so sign locally and broadcast raw TX directly with tight CU budget + rebroadcasting.
        const useDirectRpcBroadcast =
        network === 'mainnet' && Boolean(customMainnetRpc.trim());

        // Check referrer rent-exemption before adding a referral micro-transfer
        let validReferrerPk: PublicKey | undefined;
        let validReferralLamports = 0;
        if (effectiveReferrer) {
          try {
            const candidatePk = new PublicKey(effectiveReferrer);
            const candidateLamports = computeReferralLamports(
              solarLamports,
              solPriceEur
            );
            if (candidateLamports > 0 && solarLamports > candidateLamports) {
              const refBal = await connection.getBalance(candidatePk, 'confirmed');
              if (refBal > 0 || candidateLamports >= 890_880) {
                validReferrerPk = candidatePk;
                validReferralLamports = candidateLamports;
              }
            }
          } catch {
            // Skip invalid referrer silently
          }
        }

        const txs = buildSweepTransactions({
          owner: publicKey,
          accounts: selectedAccounts,
          splitPercent,
          treasury: treasuryPk,
          blockhash,
          includeComputeBudget: useDirectRpcBroadcast,
          extraSolarLamports,
          referrer: validReferrerPk,
          referralLamports: validReferralLamports,
          maxAccountsPerTx: effectiveMaxAccountsPerTx,
        });

        // Fast pre-flight simulation to catch frozen/fee-locked accounts immediately
        for (const tx of txs) {
          const simErr = await simulateSweepTransaction(connection, tx);
          if (simErr) {
            setSweepError(`${t.simulationFailedPrefix} ${simErr}`);
            return;
          }
        }

        for (const tx of txs) {
          setSweepStatusText(t.sweepStageConfirming);
          const sig = await sendAndConfirmTransactionHttp({
            connection,
            tx,
            lastValidBlockHeight,
            signTransaction,
            sendTransaction,
            useCustomRpcBroadcast: useDirectRpcBroadcast,
          });
          confirmedSigs.push(sig);
        }
      }

      setTxSignatures(confirmedSigs);
      setSweepHistory(
        appendSweepHistory({
          timestampIso: new Date().toISOString(),
          network,
          walletAddress: publicKey.toBase58(),
          txSignatures: confirmedSigs,
          accountsClosed: selectedAccounts.length,
          totalReclaimedSol: totalSol,
          userReceivedSol: userSol,
          solarSupportSol: Math.max(
            0,
            solarSol - previewReferralLamports / LAMPORTS_PER_SOL
          ),
          referralSol: previewReferralLamports / LAMPORTS_PER_SOL,
          solPriceEur,
          mode: useGaslessFlow ? 'gasless' : 'standard',
        })
      );
      recordLeaderboardEntry({
        wattsFunded,
        accountsSwept: selectedAccounts.length,
        totalSol,
        walletAddress: publicKey.toBase58(),
        isDemo: false,
      });
      setShareResult({
        accountsCount: selectedAccounts.length,
        totalSol,
        userSol,
        solarSol,
        wattsFunded,
        splitPercent,
        isDemo: false,
        txSignatures: confirmedSigs,
      });

      // Refresh balances & remaining token accounts
      setIncludeLeftoverSol(false);
      await Promise.all([
        refreshTreasury(),
        refreshConnectedBalance(),
        handleScan(publicKey.toBase58()),
        syncOnChainLeaderboard(),
      ]);
    } catch (err) {
      console.error(err);
      setSweepError(err instanceof Error ? err.message : 'Transaction rejected');
    } finally {
      setIsSweeping(false);
      setSweepStatusText(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        t={t}
        lang={lang}
        onChangeLang={onChangeLang}
        network={network}
        onChangeNetwork={onChangeNetwork}
        activePage={activePage}
        onNavigate={handleNavigate}
        showDevnetToggle={showDevnetToggle}
        onRequestMobileConnect={() => setMobileConnectModalOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-3.5 py-4 sm:space-y-6 sm:px-6 sm:py-8">
        {activePage === 'vision' ? (
          <Suspense fallback={<div className="min-h-[60vh]" />}>
            <VisionRoadmapPage
              t={t}
              lang={lang}
              network={network}
              treasuryBalanceSol={treasuryBalanceSol}
              demoBonusSol={demoBonusSol}
              solPriceEur={solPriceEur}
              extraTreasuryEur={extraTreasuryEur}
              multiChain={network === 'mainnet' ? multiChainBalances : null}
              onNavigateSweep={() => handleNavigate('sweep')}
            />
          </Suspense>
        ) : (
          <>
            <HeroBanner
              t={t}
              visionCtaLabel={visionText.heroLinkCta}
              onOpenVision={() => handleNavigate('vision')}
            />

            {!publicKey && !isDemoMode && (
              <MobileWalletConnectBar lang={lang} />
            )}

        {network === 'devnet' && (
          <Suspense fallback={null}>
            <DevnetLab
              t={t}
              onTokensCreated={() => {
                if (publicKey) handleScan(publicKey.toBase58());
              }}
            />
          </Suspense>
        )}

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 lg:col-span-8">
            <WalletScanner
              t={t}
              lang={lang}
              network={network}
              addressInput={addressInput}
              onAddressInputChange={setAddressInput}
              onScan={handleScan}
              onLoadDemo={handleLoadDemo}
              onExitDemo={handleExitDemo}
              isScanning={isScanning}
              scanError={scanError}
              accounts={accounts}
              selectedAddresses={selectedAddresses}
              onToggleSelect={handleToggleSelect}
              onSelectEmptyOnly={handleSelectEmptyOnly}
              onSelectAllUnprotected={handleSelectAllUnprotected}
              onClearSelection={handleClearSelection}
              isDemoMode={isDemoMode}
              scannedAddress={scannedAddress}
              connectedAddress={publicKey?.toBase58() ?? null}
              solPriceEur={solPriceEur}
              customMainnetRpc={customMainnetRpc}
              onSaveCustomMainnetRpc={onSaveCustomMainnetRpc}
              safetyMode={safetyMode}
              onChangeSafetyMode={handleChangeSafetyMode}
              onRevokeApprovals={handleRevokeApprovals}
              isRevoking={isRevoking}
              revokeError={revokeError}
              revokeSuccessSig={revokeSuccessSig}
              cnfts={cnfts}
              onBurnCnft={handleBurnCnft}
              burningCnftId={burningCnftId}
              cnftBurnError={cnftBurnError}
              cnftBurnSuccessId={cnftBurnSuccessId}
              onSwapDustToSol={handleSwapDustToSol}
              swappingMint={swappingMint}
              swapError={swapError}
              swapSuccessSig={swapSuccessSig}
            />
          </div>

          <div className="min-w-0 space-y-4 lg:col-span-4">
            <SplitAndSweepPanel
              t={t}
              lang={lang}
              projectStage={projectStage}
              network={network}
              selectedAccounts={selectedAccounts}
              splitPercent={splitPercent}
              onChangeSplitPercent={setSplitPercent}
              solPriceEur={solPriceEur}
              isDemoMode={isDemoMode}
              connectedAddress={publicKey?.toBase58() ?? null}
              scannedAddress={scannedAddress}
              isSweeping={isSweeping}
              txSignatures={txSignatures}
              sweepError={sweepError}
              onSweep={handleSweep}
              onRequestConnect={handleRequestConnect}
              relayerStatus={relayerStatus}
              sweepStatusText={sweepStatusText}
              sweepableLeftoverLamports={sweepableLeftoverLamports}
              includeLeftoverSol={includeLeftoverSol}
              onToggleLeftoverSol={setIncludeLeftoverSol}
              effectiveReferrer={effectiveReferrer}
              referralLamports={previewReferralLamports}
              ledgerMode={ledgerMode}
              onToggleLedgerMode={setLedgerMode}
              maxAccountsPerTx={effectiveMaxAccountsPerTx}
              canExportCsv={activeHistory.length > 0}
              onExportTaxCsv={handleExportTaxCsv}
              historyCount={activeHistory.length}
            />
            <SupporterProfileCard
              t={t}
              profile={profile}
              onChangeProfile={handleChangeProfile}
            />
            <ReferralCard
              t={t}
              connectedAddress={publicKey?.toBase58() ?? null}
              referrerAddress={referrerAddress}
              onChangeReferrer={handleChangeReferrer}
              onOpenReferralCard={(link, address) =>
                setReferralModalData({ link, address })
              }
            />
          </div>
        </div>

        <TreasuryProgress
          t={t}
          network={network}
          treasuryBalanceSol={treasuryBalanceSol}
          demoBonusSol={demoBonusSol}
          solPriceEur={solPriceEur}
          extraTreasuryEur={extraTreasuryEur}
          visionCtaLabel={visionText.heroLinkCta}
          onOpenVision={() => handleNavigate('vision')}
          quickDonationsLabel={donationsText.quickJumpBtn}
          onJumpToDonations={handleJumpToDonations}
        />

        <Leaderboard
          t={t}
          lang={lang}
          solPriceEur={solPriceEur}
          projectStage={projectStage}
          entries={leaderboard}
          currentProfile={profile}
          connectedWalletShort={
            publicKey ? shortenAddress(publicKey.toBase58(), 4) : null
          }
          onOpenCertificate={handleOpenCertificate}
          onSyncOnChain={network === 'mainnet' ? syncOnChainLeaderboard : undefined}
          isSyncingOnChain={isSyncingOnChain}
        />

            <DirectDonationsCard
          lang={lang}
          network={network}
          treasuryBalanceSol={treasuryBalanceSol}
          multiChain={network === 'mainnet' ? multiChainBalances : null}
        />

        <HowItWorks t={t} />
        <FaqSection lang={lang} />
          </>
        )}
      </main>

      <Footer
        lang={lang}
        network={network}
        hasStickyMobileBar={activePage === 'sweep' && selectedAccounts.length > 0}
        onNavigate={handleNavigate}
        onJumpToDonations={handleJumpToDonations}
      />

      {/* Sticky Mobile Quick-Action Sweep Bar */}
      {activePage === 'sweep' && selectedAccounts.length > 0 && (
        <div
          className="fixed inset-x-3 z-30 lg:hidden"
          style={{ bottom: 'max(24px, calc(env(safe-area-inset-bottom, 0px) + 16px))' }}
        >
          <div className="rounded-2xl border border-[#9945FF]/40 bg-[#080a14]/95 px-3.5 py-2.5 shadow-2xl shadow-black/80 backdrop-blur-xl sm:px-4 sm:py-3">
            {sweepError && (
              <div className="mb-2 flex items-center gap-1.5 border-b border-red-500/25 pb-2 text-[11px] text-red-200">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-400" />
                <span className="line-clamp-2">
                  {t.txErrorPrefix} {sweepError}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById('sweep-panel')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="min-w-0 flex-1 text-left"
              >
                <div className="font-mono text-xs font-extrabold text-white tabular-nums">
                  {selectedAccounts.length} •{' '}
                  <span className="text-[#14F195]">
                    {stickyBreakdown.totalSol.toFixed(4)} SOL
                  </span>
                </div>
                <div className="truncate text-[10px] text-slate-400">
                  {splitPercent}% Solar / {100 - splitPercent}% Wallet
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[10px] leading-tight tabular-nums">
                  <span className="text-emerald-400">
                    Solar: {stickyBreakdown.solarSol.toFixed(4)} SOL
                  </span>
                  <span className="text-slate-600">•</span>
                  <span className="text-sky-300">
                    Wallet: +{stickyBreakdown.userSol.toFixed(4)} SOL
                  </span>
                  {stickyBreakdown.referralSol > 0 && (
                    <>
                      <span className="text-slate-600">•</span>
                      <span className="text-amber-300">
                        Ref: {stickyBreakdown.referralSol.toFixed(4)} SOL
                      </span>
                    </>
                  )}
                </div>
              </button>
              {isDemoMode ? (
                <button
                  type="button"
                  onClick={() => {
                    void handleSweep();
                  }}
                  disabled={isSweeping}
                  className="solana-cta inline-flex min-h-10 max-w-[46%] shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-center text-xs font-extrabold leading-tight text-[#05060b] disabled:opacity-70 sm:px-4"
                >
                  {isSweeping ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                      <span>{t.ctaSweeping}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      <span>{t.ctaSimulate}</span>
                    </>
                  )}
                </button>
              ) : !connectedAddress ? (
                <button
                  type="button"
                  onClick={handleRequestConnect}
                  className="solana-cta inline-flex min-h-10 max-w-[46%] shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-center text-xs font-extrabold leading-tight text-[#05060b] sm:px-4"
                >
                  <Wallet className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.ctaConnect}</span>
                </button>
              ) : isWrongWallet ? (
                <button
                  type="button"
                  onClick={() => {
                    document
                      .getElementById('sweep-panel')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="inline-flex min-h-10 max-w-[46%] shrink-0 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-center text-[11px] font-semibold leading-tight text-amber-300"
                >
                  <span className="line-clamp-2">{t.ctaWrongWallet}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    void handleSweep();
                  }}
                  disabled={isSweeping}
                  className="solana-cta inline-flex min-h-10 max-w-[46%] shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-center text-xs font-extrabold leading-tight text-[#05060b] disabled:opacity-70 sm:px-4"
                >
                  {isSweeping ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                      <span>{sweepStatusText || t.ctaSweeping}</span>
                    </>
                  ) : (
                    <>
                      <Zap className="h-3.5 w-3.5 shrink-0" />
                      <span>{t.ctaSweep}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {shareResult && (
        <Suspense fallback={null}>
          <ShareCardModal
            t={t}
            lang={lang}
            solPriceEur={solPriceEur}
            projectStage={projectStage}
            network={network}
            result={shareResult}
            profile={shareProfileOverride ?? profile}
            onClose={() => {
              setShareResult(null);
              setShareProfileOverride(null);
            }}
          />
        </Suspense>
      )}

      {referralModalData && (
        <Suspense fallback={null}>
          <ReferralShareModal
            t={t}
            referralLink={referralModalData.link}
            referralAddress={referralModalData.address}
            profile={profile}
            onClose={() => setReferralModalData(null)}
          />
        </Suspense>
      )}

      <MobileWalletConnectModal
        open={mobileConnectModalOpen}
        lang={lang}
        onClose={() => setMobileConnectModalOpen(false)}
        onFallbackMwa={() => {
          setMobileConnectModalOpen(false);
          setWalletModalVisible(true);
        }}
      />
    </div>
  );
}

export default function App() {
  const devnetUnlocked = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('devnet') === '1';
  }, []);
  const [lang, setLang] = useState<Lang>(() => detectInitialLanguage());
  const [network, setNetwork] = useState<NetworkId>(() =>
    devnetUnlocked ? 'devnet' : 'mainnet'
  );

  const handleChangeLang = useCallback((nextLang: Lang) => {
    setLang(nextLang);
    saveLanguage(nextLang);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);
  const [customMainnetRpc, setCustomMainnetRpc] = useState<string>(() => {
    try {
      return localStorage.getItem(CUSTOM_RPC_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });

  const handleSaveCustomMainnetRpc = useCallback((url: string) => {
    const trimmed = url.trim();
    setCustomMainnetRpc(trimmed);
    try {
      if (trimmed) localStorage.setItem(CUSTOM_RPC_STORAGE_KEY, trimmed);
      else localStorage.removeItem(CUSTOM_RPC_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const endpoint = useMemo(
    () => getRpcEndpoint(network, customMainnetRpc),
    [network, customMainnetRpc]
  );
  // Empty wallets array allows Wallet Standard wallets (Phantom, Solflare, Backpack, OKX) to auto-register cleanly
  const wallets = useMemo(() => [], []);
  const shouldAutoConnect = useMemo(() => !isExternalMobileBrowser(), []);

  return (
    <ConnectionProvider key={endpoint} endpoint={endpoint}>
      <WalletProvider
        wallets={wallets}
        autoConnect={shouldAutoConnect}
        onError={(err) => {
          console.warn('Wallet adapter error:', err.message || err.name);
        }}
      >
        <WalletModalProvider>
          <SolarSweepApp
            lang={lang}
            onChangeLang={handleChangeLang}
            network={network}
            onChangeNetwork={setNetwork}
            showDevnetToggle={devnetUnlocked}
            customMainnetRpc={customMainnetRpc}
            onSaveCustomMainnetRpc={handleSaveCustomMainnetRpc}
          />
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
