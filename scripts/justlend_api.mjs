import { TronWeb } from 'tronweb';
import dotenv from 'dotenv';
import { fileURLToPath, pathToFileURL } from 'url';
import { dirname, resolve } from 'path';
import { createInvalidInputError } from './mcp_contract.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const ENV_FILE_PATH = resolve(__dirname, '../.env');

export function loadInstallEnv(envPath = ENV_FILE_PATH) {
  return dotenv.config({ path: envPath });
}

loadInstallEnv();

// JustLend V1 Protocol Constants (Mainnet & Nile)
// Synced from mcp-server-justlend src/core/chains.ts
export const NETWORK_CONFIGS = {
  mainnet: {
    network: 'mainnet',
    fullHost: 'https://api.trongrid.io',
    apiHost: 'https://labc.ablesdxd.link',
    contracts: {
      COMPTROLLER: 'TGjYzgCyPobsNS9n6WcbdLVR9dH7mWqFx7',
      PRICE_ORACLE: 'TGnYnSn4G9PgWFj7QQemh4YMZKp3fkympJ',
    },
    markets: {
      TRX:  { symbol: 'TRX',  jToken: 'TE2RzoSV3wFK99w6J9UnnZ4vLfXYoxvRwP', decimals: 6,  isNative: true },
      USDT: { symbol: 'USDT', underlying: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t', jToken: 'TXJgMdjVX5dKiQaUi9QobwNxtSQaFqccvd', decimals: 6,  isNative: false },
      USDD: { symbol: 'USDD', underlying: 'TXDk8mbtRbXeYuMNS83CfKPaYYT8XWv9Hz', jToken: 'TKFRELGGoRgiayhwJTNNLqCNjFoLBh3Mnf', decimals: 18, isNative: false },
      USDC: { symbol: 'USDC', underlying: 'TEkxiTehnzSmSe2XqrBj4w32RUN966rdz8', jToken: 'TNSBA6KvSvMoTqQcEgpVK7VhHT3z7wifxy', decimals: 6,  isNative: false },
      BTC:  { symbol: 'BTC',  underlying: 'TN3W4H6rK2ce4vX9YnFQHwKENnHjoxb3m9', jToken: 'TLeEu311Cbw63BcmMHDgDLu7fnk9fqGcqT', decimals: 8,  isNative: false },
      ETH:  { symbol: 'ETH',  underlying: 'THb4CqiFdwNHsWsQCs4JhzwjMWys4aqCbF', jToken: 'TR7BUFRQeq1w5jAZf1FKx85SHuX6PfMqsV', decimals: 18, isNative: false },
      SUN:  { symbol: 'SUN',  underlying: 'TSSMHYeV2uE9qYH95DqyoCuNCzEL1NvU3S', jToken: 'TPXDpkg9e3eZzxqxAUyke9S4z4pGJBJw9e', decimals: 18, isNative: false },
      WIN:  { symbol: 'WIN',  underlying: 'TLa2f6VPqDgRE67v1736s7bJ8Ray5wYjU7', jToken: 'TRg6MnpsFXc82ymUPgf5qbj59ibxiEDWvv', decimals: 6,  isNative: false },
    },
  },
  nile: {
    network: 'nile',
    fullHost: 'https://nile.trongrid.io',
    apiHost: null, // No public JustLend REST API exists for Nile; set JUSTLEND_API_HOST for a custom backend
    contracts: {
      COMPTROLLER: 'TJUCStq3WqfKqZLuZje5v7z6Ua6iBry1P6',
      PRICE_ORACLE: '',
    },
    markets: {
      TRX:  { symbol: 'TRX',  jToken: 'TKM7w4qFmkXQLEF2MgrQroBYpd5TY7i1pq', decimals: 6,  isNative: true },
      USDT: { symbol: 'USDT', underlying: 'TPYwAC9Y4uUcT2QH3WPPjqxzJSJWymMoMS', jToken: 'TT6Qk1qrBM4MgyskYZx5pjeJjvv3fdL2ih', decimals: 6,  isNative: false },
      USDD: { symbol: 'USDD', underlying: 'TZ78R2E6ejfFhxq8hxrmuqT6hGBxjHQbo4', jToken: 'TBqtwZhjP49heKsoTHeX5MhKBJMmyuP88b', decimals: 18, isNative: false },
      USDC: { symbol: 'USDC', underlying: 'TM1Xq1HHd5RTcR4VAiQ8oV6CQvfVdn3F1f', jToken: 'TMsoCkr2yhukcGnvjhVk8Gj541BCQPEHwm', decimals: 6,  isNative: false },
      BTC:  { symbol: 'BTC',  underlying: 'TSkW3KiyHNbS9ozn99PHZz6rz1V2DMBFVa', jToken: 'TBGCExAC3iRk5EXAVXEer3bwhTi9EN9rht', decimals: 8,  isNative: false },
      ETH:  { symbol: 'ETH',  underlying: 'TTynJcuXkXUMBBU6ReC437eG4qafq9qU98', jToken: 'TYVr8QECrDkf6EAiKehok5FF3ckWV5Ds7k', decimals: 18, isNative: false },
      SUN:  { symbol: 'SUN',  underlying: 'TESJCkrX1rrNgJNb69b4vUJzSNBn1B8iZC', jToken: 'TYf16sZLR9uXpm63bXsRCNQMQFvqqvXQ2t', decimals: 18, isNative: false },
      WIN:  { symbol: 'WIN',  underlying: 'TLdhbJkAxt3UxUyY7DpnkDt6uiDTyHeRNd', jToken: 'TZ51C31Zh3qBSRBnTmbcuRX1rqyhzoCe8Q', decimals: 6,  isNative: false },
    },
  },
};

export function resolveNetworkConfig(network = process.env.NETWORK) {
  const normalized = typeof network === 'string' && network.trim()
    ? network.trim().toLowerCase()
    : 'mainnet';
  const config = NETWORK_CONFIGS[normalized];
  if (!config) {
    throw createInvalidInputError(`Unsupported NETWORK: ${network}. Supported values: mainnet, nile.`);
  }
  return config;
}

const MANTISSA = 1e18;

// Minimal Comptroller ABI for getAccountLiquidity
const COMPTROLLER_ABI = [
  {
    "constant": true,
    "inputs": [{ "name": "account", "type": "address" }],
    "name": "getAccountLiquidity",
    "outputs": [
      { "name": "", "type": "uint256" },
      { "name": "", "type": "uint256" },
      { "name": "", "type": "uint256" }
    ],
    "type": "function",
    "stateMutability": "view"
  }
];

class JustLendAPI {
  constructor(options = {}) {
    const config = resolveNetworkConfig(options.network ?? process.env.NETWORK);
    const apiKey = options.apiKey ?? process.env.TRONGRID_API_KEY;

    this.network = config.network;
    this.fullHost =
      typeof options.fullHost === 'string' && options.fullHost.trim()
        ? options.fullHost.trim()
        : config.fullHost;
    const rawApiHost =
      typeof options.apiHost === 'string' && options.apiHost.trim()
        ? options.apiHost.trim()
        : typeof process.env.JUSTLEND_API_HOST === 'string' && process.env.JUSTLEND_API_HOST.trim()
          ? process.env.JUSTLEND_API_HOST.trim()
          : config.apiHost;
    this.apiHost = rawApiHost ? rawApiHost.replace(/\/+$/, '') : null;
    this.contracts = config.contracts;
    this.markets = config.markets;

    this.tronWeb = options.tronWeb || new TronWeb({
      fullHost: this.fullHost,
      ...(apiKey ? { headers: { 'TRON-PRO-API-KEY': apiKey } } : {}),
    });
  }

  async _fetchApiJson(path) {
    if (!this.apiHost) {
      throw createInvalidInputError(
        `Unsupported on NETWORK=${this.network}: no public JustLend REST API endpoint is available for ${this.network}. ` +
        `Set JUSTLEND_API_HOST to a custom API endpoint, or use on-chain tools (get_account_summary, get_trx_balance, get_token_balance, check_allowance, get_supported_markets).`
      );
    }
    const resp = await fetch(`${this.apiHost}${path}`);
    if (resp && typeof resp.ok === 'boolean' && !resp.ok) {
      throw new Error(`HTTP ${resp.status} from ${this.apiHost}${path}`);
    }
    const data = await resp.json();
    if (!data || typeof data !== 'object') {
      throw new Error(`API Error: unexpected response from ${this.apiHost}${path}`);
    }
    if (data.code !== 0) throw new Error(`API Error: ${data.code}`);
    if (data.data === undefined || data.data === null) {
      throw new Error(`API Error: missing data field from ${this.apiHost}${path}`);
    }
    return data.data;
  }

  _extractConstantResultHex(result, expectedWords, label) {
    if (!result || typeof result !== 'object') {
      throw new Error(`Failed to read ${label}: empty contract response`);
    }
    if (result.result?.result !== true) {
      throw new Error(`Failed to read ${label}: contract call did not succeed`);
    }
    const contractRet = result.transaction?.ret?.[0]?.contractRet;
    if (contractRet !== undefined && contractRet !== 'SUCCESS') {
      throw new Error(`Failed to read ${label}: contract returned ${contractRet}`);
    }
    if (!Array.isArray(result.constant_result) || result.constant_result.length !== 1) {
      throw new Error(`Failed to read ${label}: unexpected constant_result structure`);
    }
    const rawHex = result.constant_result[0];
    if (typeof rawHex !== 'string') {
      throw new Error(`Failed to read ${label}: unexpected response payload`);
    }
    const normalizedHex = rawHex.replace(/^0x/i, '');
    const expectedLength = expectedWords * 64;
    if (normalizedHex.length !== expectedLength || !/^[0-9a-fA-F]+$/.test(normalizedHex)) {
      throw new Error(`Failed to read ${label}: unexpected response payload length`);
    }
    return normalizedHex;
  }

  // --- Market Data ---

  // Fetch mining reward data for a jToken from detail API
  async _getJTokenMiningData(jtokenAddr) {
    try {
      const d = await this._fetchApiJson(`/justlend/markets/jtokenDetails?jtokenAddr=${encodeURIComponent(jtokenAddr)}`);
      return {
        farmRewardUSD24h: parseFloat(d.farmRewardUSD24h || 0),
        farmRewardUsdd24h: parseFloat(d.farmRewardUsddAmount24h || 0),
        farmRewardTrx24h: parseFloat(d.farmRewardTrxAmount24h || 0),
      };
    } catch {
      return null;
    }
  }

  // Fetches comprehensive market data including mining/staking reward APY
  async getAllMarkets() {
    try {
      const marketData = await this._fetchApiJson('/justlend/markets');
      if (!Array.isArray(marketData?.jtokenList)) {
        throw new Error('Unexpected markets API response: missing jtokenList');
      }

      const activeMarkets = marketData.jtokenList
        .filter(m => m.isValid === "1" || m.isValid === 1);

      // Fetch mining details for all markets in parallel
      const miningDetails = await Promise.all(
        activeMarkets.map(m => this._getJTokenMiningData(m.jtokenAddress))
      );

      return activeMarkets.map((m, i) => {
        const supplyAPY = parseFloat(m.depositedAPY) * 100;
        const underlyingIncrementAPY = parseFloat(m.underlyingIncrementApy || 0) * 100;
        const borrowAPY = parseFloat(m.borrowedAPY) * 100;
        const tvlUSD = parseFloat(m.depositedUSD);

        // Mining APY from jToken details: (dailyRewardUSD * 365 / TVL) * 100
        const mining = miningDetails[i];
        const farmRewardUSD24h = mining?.farmRewardUSD24h || 0;
        const miningAPY = tvlUSD > 0 ? (farmRewardUSD24h * 365 / tvlUSD) * 100 : 0;

        const totalSupplyAPY = supplyAPY + underlyingIncrementAPY + miningAPY;

        const result = {
          symbol: m.collateralSymbol,
          jToken: m.jtokenAddress,
          supplyAPY: `${supplyAPY.toFixed(2)}%`,
          totalSupplyAPY: `${totalSupplyAPY.toFixed(2)}%`,
          borrowAPY: `${borrowAPY.toFixed(2)}%`,
          tvlUSD: `$${tvlUSD.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
        };

        // Add mining detail when present
        if (miningAPY > 0) {
          result.miningAPY = `${miningAPY.toFixed(2)}%`;
          // Build reward detail string
          const parts = [];
          if (mining.farmRewardUsdd24h > 0) parts.push(`${mining.farmRewardUsdd24h.toFixed(0)} USDD`);
          if (mining.farmRewardTrx24h > 0) parts.push(`${mining.farmRewardTrx24h.toFixed(0)} TRX`);
          if (parts.length > 0) {
            result.miningRewardPerDay = `${parts.join(' + ')} ($${farmRewardUSD24h.toFixed(0)}/day)`;
          }
        }
        if (underlyingIncrementAPY > 0) {
          result.stakingAPY = `${underlyingIncrementAPY.toFixed(2)}%`;
        }

        return result;
      });
    } catch (error) {
      throw error;
    }
  }

  // --- API Queries ---

  // Protocol dashboard: total supply, borrow, TVL, user count
  async getDashboard() {
    return this._fetchApiJson('/justlend/markets/dashboard');
  }

  // Detailed jToken info: interest rate model, reserves, mining rewards, etc.
  async getJTokenDetails(jtokenAddr) {
    return this._fetchApiJson(`/justlend/markets/jtokenDetails?jtokenAddr=${encodeURIComponent(jtokenAddr)}`);
  }

  // User account data from API (more stable than contract queries)
  async getAccountDataFromAPI(address) {
    return this._fetchApiJson(`/justlend/account?addr=${encodeURIComponent(address)}`);
  }

  // List the bundled balance/allowance shortcuts with addresses for the active network
  getSupportedMarkets() {
    return Object.entries(this.markets).map(([key, m]) => ({
      symbol: m.symbol,
      jToken: m.jToken,
      underlying: m.underlying || 'native TRX',
      decimals: m.decimals,
      isNative: m.isNative,
    }));
  }

  // Check TRC20 allowance for a jToken market
  async checkAllowance(address, assetSymbol) {
    if (typeof address !== 'string' || !address.trim()) {
      throw createInvalidInputError('Missing address');
    }
    if (typeof assetSymbol !== 'string' || !assetSymbol.trim()) {
      throw createInvalidInputError('Missing asset symbol');
    }
    const normalizedSymbol = assetSymbol.trim().toUpperCase();
    const market = Object.hasOwn(this.markets, normalizedSymbol) ? this.markets[normalizedSymbol] : null;
    if (!market) throw createInvalidInputError(`Unknown asset: ${assetSymbol}`);
    if (market.isNative) return { asset: market.symbol, allowance: 'Infinity', needsApproval: false, note: 'Native TRX does not require approval' };

    const result = await this.tronWeb.transactionBuilder.triggerConstantContract(
      market.underlying,
      'allowance(address,address)',
      { _isConstant: true },
      [
        { type: 'address', value: address },
        { type: 'address', value: market.jToken }
      ],
      address
    );
    const hex = this._extractConstantResultHex(result, 1, 'allowance');
    const raw = BigInt('0x' + hex);
    const allowance = Number(raw) / (10 ** market.decimals);
    return {
      asset: market.symbol,
      spender: market.jToken,
      allowance: allowance.toString(),
      needsApproval: raw === 0n,
    };
  }

  // --- Account & Position ---

  async getTrxBalance(address) {
    if (typeof address !== 'string' || !address.trim()) {
      throw createInvalidInputError('Missing address');
    }
    const balanceInSun = await this.tronWeb.trx.getBalance(address);
    const numericBalance = typeof balanceInSun === 'bigint' ? Number(balanceInSun) : Number(balanceInSun);
    if (!Number.isFinite(numericBalance) || numericBalance < 0) {
      throw new Error('Failed to read TRX balance: unexpected response payload');
    }
    return { address, balance: `${(numericBalance / 1e6).toFixed(6)} TRX` };
  }

  async getTokenBalance(address, tokenSymbol) {
    if (typeof address !== 'string' || !address.trim()) {
      throw createInvalidInputError('Missing address');
    }
    if (typeof tokenSymbol !== 'string' || !tokenSymbol.trim()) {
      throw createInvalidInputError('Missing token symbol');
    }
    const normalizedSymbol = tokenSymbol.trim().toUpperCase();
    const market = Object.hasOwn(this.markets, normalizedSymbol) ? this.markets[normalizedSymbol] : null;
    if (!market) {
      throw createInvalidInputError(`Unknown asset: ${tokenSymbol}`);
    }
    if (market.isNative) return this.getTrxBalance(address);

    const result = await this.tronWeb.transactionBuilder.triggerConstantContract(
      market.underlying,
      'balanceOf(address)',
      { _isConstant: true },
      [{ type: 'address', value: address }],
      address
    );
    const hex = this._extractConstantResultHex(result, 1, 'token balance');
    const balance = Number(BigInt('0x' + hex)) / (10 ** market.decimals);
    return { address, token: market.symbol, balance: balance.toString() };
  }

  async getAccountSummary(address) {
    if (typeof address !== 'string' || !address.trim()) {
      throw createInvalidInputError('Missing address');
    }
    const result = await this.tronWeb.transactionBuilder.triggerConstantContract(
      this.contracts.COMPTROLLER,
      'getAccountLiquidity(address)',
      { _isConstant: true },
      [{ type: 'address', value: address }],
      address
    );

    const hexResults = this._extractConstantResultHex(result, 3, 'comptroller getAccountLiquidity');

    // Returns (uint256 error, uint256 liquidity, uint256 shortfall) — 3x 32-byte words
    const errorCode = BigInt('0x' + hexResults.substring(0, 64));
    if (errorCode !== 0n) {
      throw new Error(
        `Comptroller getAccountLiquidity returned error code ${errorCode.toString()}; unable to determine account safety status`
      );
    }

    const liquidity = BigInt('0x' + hexResults.substring(64, 128));
    const shortfall = BigInt('0x' + hexResults.substring(128, 192));

    const liquidityUSD = Number(liquidity) / MANTISSA;
    const shortfallUSD = Number(shortfall) / MANTISSA;
    if (!Number.isFinite(liquidityUSD) || !Number.isFinite(shortfallUSD)) {
      throw new Error('Failed to read comptroller getAccountLiquidity: non-finite USD conversion');
    }

    return {
      address,
      liquidityUSD: liquidityUSD.toFixed(2),
      shortfallUSD: shortfallUSD.toFixed(2),
      isLiquidatable: shortfall > 0n,
      status: shortfall > 0n ? 'AT RISK' : 'SAFE',
    };
  }

}

// CLI Handler
async function main() {
  const [command, ...args] = process.argv.slice(2);
  const api = new JustLendAPI();

  try {
    switch (command) {
      case 'markets':
        console.log(JSON.stringify(await api.getAllMarkets(), null, 2));
        break;
      case 'balance':
        console.log(JSON.stringify(await api.getTokenBalance(args[0], args[1] || 'TRX'), null, 2));
        break;
      case 'account':
        console.log(JSON.stringify(await api.getAccountSummary(args[0]), null, 2));
        break;
      case 'dashboard':
        console.log(JSON.stringify(await api.getDashboard(), null, 2));
        break;
      case 'jtoken-details': // Usage: node justlend_api.mjs jtoken-details <jtokenAddr>
        console.log(JSON.stringify(await api.getJTokenDetails(args[0]), null, 2));
        break;
      case 'account-api': // Usage: node justlend_api.mjs account-api <address>
        console.log(JSON.stringify(await api.getAccountDataFromAPI(args[0]), null, 2));
        break;
      case 'supported-markets':
        console.log(JSON.stringify(api.getSupportedMarkets(), null, 2));
        break;
      case 'allowance': // Usage: node justlend_api.mjs allowance <address> <symbol>
        console.log(JSON.stringify(await api.checkAllowance(args[0], args[1]), null, 2));
        break;
      default:
        console.log('Available commands: \n - markets \n - balance <address> [symbol] \n - account <address> \n - dashboard \n - jtoken-details <jtokenAddr> \n - account-api <address> \n - supported-markets \n - allowance <address> <symbol>');
    }
  } catch (error) {
    console.error("Execution Error:", error.message);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(err => {
    console.error(err);
    process.exitCode = 1;
  });
}

export default JustLendAPI;
