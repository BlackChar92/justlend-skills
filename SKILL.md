---
name: justlend-dao
description: >-
  Read-only query surface for JustLend DAO lending on TRON — real-time market
  data (APY/TVL/rates), account liquidity/shortfall risk and API positions,
  jToken details, TRC20 balances, and allowances, via the bundled 9-tool MCP
  server. Use when the user asks about JustLend markets, their lending
  position/health, or TRON lending data. For write actions
  (supply/borrow/repay/withdraw, stake, vote, rent or directly buy energy) use
  the matching write skill plus the full @justlend/mcp-server-justlend. Not for
  non-TRON chains or non-JustLend protocols.
---

# JustLend DAO — AI Agent Skill

This skill enables AI agents to interact with the [JustLend DAO](https://justlend.org) lending protocol on the TRON blockchain. Query real-time market data, check account positions, and analyze lending data via MCP tools.

## Prerequisites

- **Node.js 24.22.3** (recommended)
- **TronGrid API Key** — get from [trongrid.io](https://www.trongrid.io/)

## Available Tools

| Tool | Inputs | Description |
|------|--------|-------------|
| `get_all_markets` | — | Live JustLend markets: `symbol`, `jToken`, `supplyAPY`, `totalSupplyAPY`, `borrowAPY`, `tvlUSD` (+ optional `miningAPY`, `miningRewardPerDay`, `stakingAPY`) |
| `get_account_summary` | `address` | On-chain Comptroller summary: `address`, `liquidityUSD`, `shortfallUSD`, `isLiquidatable`, `status` (`SAFE` / `AT RISK`; judge risk by `isLiquidatable` / `status`, not `shortfallUSD > 0`); fails on non-zero error code |
| `get_trx_balance` | `address` | Native TRX balance (`{ address, balance }`) |
| `get_token_balance` | `address`, `token` | Bundled shortcut token balance (e.g., `TRX`, `USDT`, `USDD`); unknown symbols return `invalid_input` |
| `get_dashboard` | — | Protocol overview: total supply, total borrow, TVL, user count |
| `get_jtoken_details` | `jtokenAddr` | Detailed jToken info: interest rate model, reserves, mining rewards |
| `get_account_data_from_api` | `address` | Comprehensive account data from API (positions, balances, rewards) |
| `get_supported_markets` | — | List the 8 bundled balance/allowance shortcuts with addresses |
| `check_allowance` | `address`, `asset` | Check TRC20 approval status for JustLend contracts |

## Critical Rules

### Liquidity & Liquidation Risk Check
Always call `get_account_summary` before advising a user about their position. Judge liquidation risk strictly by `isLiquidatable === true` or `status === "AT RISK"` (computed from the raw on-chain `shortfall > 0n`), **not** by comparing the formatted `shortfallUSD` string against `0` — a small non-zero shortfall below `$0.005` rounds to `"0.00"` while the account is already `isLiquidatable: true` (`status: "AT RISK"`). If the Comptroller returns a non-zero error code or malformed RPC payload, the tool returns an error instead of `SAFE`.

### Address Validation, Contract Holders & Unactivated Accounts
Keep TRON address validation, holder type, and account activation separate:
- Validate TRON addresses client-side with a full Base58Check checksum check (for example `TronWeb.isAddress()`); the regex `^T[1-9A-HJ-NP-Za-km-z]{33}$` checks shape only, not checksum. An empty API position list only means no matching JustLend record — never infer address validity, account activation, or zero TRC20 balance from it.
- **Contract addresses can also hold TRC20 tokens** — pass valid smart-contract addresses directly to `get_token_balance` / on-chain `balanceOf(address)` (*合约地址也可以持有代币，请按该地址查询 `balanceOf`*); never refuse a valid contract address.
- **Unactivated valid accounts** may return `{}` on account-metadata lookups while TRC20 `balanceOf(address)` returns `0`; report activation status and token balance separately. Remember `invalid_input` is a generic parameter error (e.g. `Unknown asset: STUB`), so always inspect the specific error message rather than blaming the address.

## Typical Workflows

### Check Market Rates
1. `get_all_markets` — view live markets (`supplyAPY`, `totalSupplyAPY`, `borrowAPY`, `tvlUSD`)
2. Compare `totalSupplyAPY` (includes mining/staking rewards) across markets

### Analyze Account Position
1. `get_account_summary` — check on-chain `isLiquidatable`, `status` (`SAFE` / `AT RISK`), `liquidityUSD`, and `shortfallUSD`
2. `get_account_data_from_api` — get detailed position data, balances, and rewards
3. `get_token_balance` — check specific bundled token shortcut balances

### Check Token Approval Status
1. `check_allowance` — verify if a TRC20 token is approved for JustLend

## Bundled Asset Shortcuts (Mainnet)

| Symbol | Type | jToken Address |
|--------|------|---------------|
| TRX | Native | `TE2RzoSV3wFK99w6J9UnnZ4vLfXYoxvRwP` |
| USDT | TRC20 | `TXJgMdjVX5dKiQaUi9QobwNxtSQaFqccvd` |
| USDD | TRC20 | `TKFRELGGoRgiayhwJTNNLqCNjFoLBh3Mnf` |
| USDC | TRC20 | `TNSBA6KvSvMoTqQcEgpVK7VhHT3z7wifxy` |
| BTC  | TRC20 | `TLeEu311Cbw63BcmMHDgDLu7fnk9fqGcqT` |
| ETH  | TRC20 | `TR7BUFRQeq1w5jAZf1FKx85SHuX6PfMqsV` |
| SUN  | TRC20 | `TPXDpkg9e3eZzxqxAUyke9S4z4pGJBJw9e` |
| WIN  | TRC20 | `TRg6MnpsFXc82ymUPgf5qbj59ibxiEDWvv` |

> When `NETWORK=nile` is configured (in `justlend-skills/.env` or client `env`), `get_supported_markets` and the on-chain RPC tools (`get_account_summary`, `get_trx_balance`, `get_token_balance`, `check_allowance`) automatically use Nile testnet contracts on `https://nile.trongrid.io`. REST-backed tools (`get_all_markets`, `get_dashboard`, `get_jtoken_details`, `get_account_data_from_api`) have no public Nile endpoint and require setting `JUSTLEND_API_HOST`.
>
> This shortcut table is not the protocol roster. The verified V1 inventory is **24 markets (18 active + 6 legacy)**, including active `jU`. Use `get_all_markets` for the visible live inventory or the full MCP server for the complete static address catalog.

## MCP Output Contract

Prefer `structuredContent`: successes return `{ schemaVersion: "1.0.0", tool, result }`; failures return `{ schemaVersion, tool, error, errorCode, retryable, hint }` with `isError: true`. Only `rate_limit` and `transient` failures are safe to retry automatically with backoff. The text content preserves the raw JSON success payload for older clients.

## Example Prompts

- "What are the current supply APYs on JustLend? Which market has the best rate?"
- "Show me the JustLend protocol dashboard — total TVL, users, and borrow volume."
- "Check my JustLend account — is my position safe from liquidation?"
- "Show me detailed info for the jUSDT market including the interest rate model."
- "How much TRX do I have in my wallet?"
- "List all supported JustLend markets and their addresses."
- "Quote a direct energy purchase for these receiver addresses."
- "List the bundled balance and allowance shortcuts with their addresses."

## Security

- This is a **read-only** skill — no transaction signing or write operations
- Only requires a TronGrid API key for blockchain read access
- Direct energy purchase uses `justlend-energy-purchase` with the full MCP server; it is not provided by this bundled read-only MCP.
