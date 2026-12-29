import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { nodePolyfills } from 'vite-plugin-node-polyfills';
import {
  getRelayerStatus,
  prepareGaslessSweep,
} from './server/gaslessRelayer';

const DEFAULT_TREASURY_ADDRESS =
  '93erY3rMx8d2AesBVrt8wLf42hsdnErBx27WWroVzxVL';

function stripExternalFontImportPlugin(): Plugin {
  const fontImportRe =
    /@import\s+(?:url\()?['"]https:\/\/fonts\.googleapis\.com[^'")]+['"]\)?\s*;\s*/gi;
  return {
    name: 'strip-wallet-adapter-font-import',
    enforce: 'pre',
    transform(code, id) {
      if (id.includes('wallet-adapter-react-ui') && id.endsWith('.css')) {
        return {
          code: code.replace(fontImportRe, ''),
          map: null,
        };
      }
      return null;
    },
    generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type === 'asset' && file.fileName.endsWith('.css')) {
          const css =
            typeof file.source === 'string'
              ? file.source
              : Buffer.from(file.source).toString('utf8');
          if (fontImportRe.test(css)) {
            fontImportRe.lastIndex = 0;
            file.source = css.replace(fontImportRe, '');
          }
        }
      }
    },
  };
}

function gaslessRelayerPlugin(opts: {
  rpcUrl: string;
  relayerSecret?: string;
  treasuryAddress: string;
}): Plugin {
  return {
    name: 'solar-sweep-gasless-relayer',
    configureServer(server) {
      server.middlewares.use('/api/gasless-sweep', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');

        if (req.method === 'GET') {
          try {
            const status = await getRelayerStatus(
              opts.rpcUrl,
              opts.relayerSecret
            );
            res.statusCode = 200;
            res.end(JSON.stringify(status));
          } catch (err) {
            res.statusCode = 500;
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : 'Status check failed',
              })
            );
          }
          return;
        }

        if (req.method !== 'POST') {
          res.setHeader('Allow', 'GET, POST');
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method Not Allowed' }));
          return;
        }

        const chunks: Uint8Array[] = [];
        req.on('data', (chunk: Uint8Array) => chunks.push(chunk));
        req.on('end', async () => {
          try {
            const rawBody = Buffer.concat(chunks).toString('utf8');
            const body = JSON.parse(rawBody || '{}') as {
              owner?: string;
              accountAddresses?: string[];
              splitPercent?: number;
              includeLeftoverSol?: boolean;
              referrerAddress?: string;
            };

            const result = await prepareGaslessSweep({
              rpcUrl: opts.rpcUrl,
              relayerSecret: opts.relayerSecret,
              treasuryAddress: opts.treasuryAddress,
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

            res.statusCode = result.ok ? 200 : result.status;
            res.end(JSON.stringify(result));
          } catch (err) {
            res.statusCode = 500;
            res.end(
              JSON.stringify({
                ok: false,
                error:
                  err instanceof Error ? err.message : 'Gasless relayer error',
              })
            );
          }
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const rawTarget =
    env.SOLANA_MAINNET_RPC_URL ||
    process.env.SOLANA_MAINNET_RPC_URL ||
    'https://api.mainnet-beta.solana.com';
  const parsedTarget = new URL(rawTarget);
  const targetOrigin = parsedTarget.origin;
  const targetPathAndQuery = `${parsedTarget.pathname}${parsedTarget.search}`;

  const relayerSecret =
    env.RELAYER_PRIVATE_KEY || process.env.RELAYER_PRIVATE_KEY;
  const treasuryAddress =
    env.SOLANA_TREASURY_ADDRESS ||
    process.env.SOLANA_TREASURY_ADDRESS ||
    DEFAULT_TREASURY_ADDRESS;

  return {
    plugins: [
      stripExternalFontImportPlugin(),
      react(),
      tailwindcss(),
      nodePolyfills({
        include: ['buffer', 'process', 'crypto', 'stream', 'util'],
        globals: {
          Buffer: true,
          global: true,
          process: true,
        },
      }),
      gaslessRelayerPlugin({
        rpcUrl: rawTarget,
        relayerSecret,
        treasuryAddress,
      }),
    ],
    server: {
      port: 5173,
      host: true,
      proxy: {
        '/api/solana-mainnet': {
          target: targetOrigin,
          changeOrigin: true,
          rewrite: () => targetPathAndQuery,
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              // Strip browser Origin/Referer so upstream RPC accepts proxied requests
              proxyReq.removeHeader('origin');
              proxyReq.removeHeader('referer');
            });
          },
        },
      },
    },
    build: {
      target: 'es2022',
      sourcemap: false,
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('@solana/wallet-adapter')) return 'vendor-wallet';
            if (
              id.includes('@solana/web3.js') ||
              id.includes('@solana/spl-token')
            ) {
              return 'vendor-solana';
            }
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (
              id.includes('/react/') ||
              id.includes('/react-dom/') ||
              id.includes('\\react\\') ||
              id.includes('\\react-dom\\')
            ) {
              return 'vendor-react';
            }
            return undefined;
          },
        },
      },
    },
  };
});
