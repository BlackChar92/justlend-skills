---
name: justlend-lending-v1
description: >-
  Supply, borrow, repay, and withdraw on JustLend V1 pooled (Compound-style)
  jToken markets on TRON, plus enable/disable collateral and TRC20 approvals.
  Use when the user wants to lend, borrow, repay, or withdraw on JustLend V1.
  Writes require the full @justlend/mcp-server-justlend and a signing wallet.
  Not for V2 isolated markets (use justlend-lending-v2) or read-only queries
  (use the base justlend-dao skill).
---

# JustLend Lending Data Query

Core query skill for JustLend DAO on TRON. Enables AI agents to query market data, check account positions, and analyze lending information.

## Workflow Rules

### 1. Always Check Before Advising
- Use `get_all_markets` to find the best supply/borrow APYs (includes mining rewards).
- Use `get_dashboard` for protocol-level stats (total TVL, user count).
- Use `get_account_summary` to check on-chain `isLiquidatable`, `status` (`SAFE` / `AT RISK`), `liquidityUSD`, and `shortfallUSD`, and `get_account_data_from_api` for detailed positions. Judge liquidation risk strictly by `isLiquidatable: true` / `status: "AT RISK"` (not `shortfallUSD > 0`, because a non-zero shortfall under `$0.005` rounds to `"0.00"` while already `AT RISK`).
- Use `get_trx_balance` or `get_token_balance` to check balances.
- Use `check_allowance` to verify TRC20 approval status.

## Available Tools

| Tool | Description |
|------|-------------|
| `get_all_markets` | Live markets: `symbol`, `jToken`, `supplyAPY`, `totalSupplyAPY`, `borrowAPY`, `tvlUSD` (+ optional mining/staking APY) |
| `get_dashboard` | Protocol overview: total supply, borrow, TVL, user count |
| `get_supported_markets` | List the 8 bundled balance/allowance shortcuts with addresses for the active `NETWORK` |
| `get_jtoken_details` | Detailed jToken info: interest rate model, reserves, mining rewards |
| `get_account_summary` | On-chain Comptroller liquidity summary (`address`, `liquidityUSD`, `shortfallUSD`, `isLiquidatable`, `status`) |
| `get_account_data_from_api` | Comprehensive account data from API (positions, rewards) |
| `get_trx_balance` | Native TRX balance |
| `get_token_balance` | Bundled shortcut token balance (unknown symbols fail with `invalid_input`) |
| `check_allowance` | Check TRC20 approval status for JustLend |

## Examples

- "Check the current supply APY for USDT and USDD. Which is higher?"
- "Show me the JustLend protocol dashboard."
- "What's the detailed info for the jUSDT market?"
- "Check my JustLend account — is my position safe from liquidation?"
- "Do I have USDT approved for JustLend?"
- "List the bundled JustLend balance and allowance shortcuts."
