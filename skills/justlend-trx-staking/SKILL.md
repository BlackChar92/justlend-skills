---
name: justlend-trx-staking
description: >-
  Liquid-stake TRX on JustLend to receive sTRX (earns staking rewards, stays
  usable in DeFi), and unstake / claim / withdraw. Use when the user wants to
  stake or unstake TRX, or asks about sTRX. Unstaking has an unbonding period.
  Writes require the full MCP server plus a signing wallet. Not for plain TRX
  transfers.
---

# JustLend sTRX Staking

Liquid staking skill for TRX on JustLend. Stake TRX to receive sTRX tokens, which earn staking rewards automatically while remaining usable in DeFi protocols.

> **Component, wallet & confirmation boundary:**
> - **Bundled 9-tool lite server ends at V1 reads:** It can check native `get_trx_balance`, but does **not** expose sTRX tools. Hand off to the full MCP server ([@justlend/mcp-server-justlend](https://github.com/justlend/mcp-server-justlend)) for all sTRX reads and writes.
> - **Read-only status queries (no signing, no HITL — distinguish wallet context):** `get_strx_dashboard` needs no wallet; `get_strx_account`, `get_strx_balance`, and `check_strx_withdrawal_eligibility` need no wallet when `address` is passed explicitly, or require a **configured wallet context** (still no signing, no HITL) when `address` is omitted. Reading status never authorizes a transaction.
> - **Write handoff (`stake_trx_to_strx`, `unstake_strx`, `claim_strx_rewards`):** Switching from viewing sTRX status to initiating an unstake/stake/claim requires the full MCP server with a **signing wallet**, previewing current sTRX balance / exchange rate and the **~14-day unbonding period** (for `unstake_strx`), and obtaining **explicit user HITL confirmation** before signing.

## How sTRX Works

1. **Stake**: Deposit TRX into the sTRX contract → receive sTRX tokens
2. **Rewards**: Staking rewards accrue to the sTRX/TRX exchange rate (sTRX appreciates over time)
3. **Unstake**: Burn sTRX via `unstake_strx` → wait ~14-day unbonding period → check `check_strx_withdrawal_eligibility` → claim available TRX via `claim_strx_rewards`

## Tools (Full MCP Server)

| Tool | Description | Write? | Wallet & HITL |
|------|-------------|--------|---------------|
| `get_strx_dashboard` | Staking APY, exchange rate, total supply | No | No wallet / no HITL |
| `get_strx_account` | User staking info (staked amount, income, rewards) | No | Explicit `address`: no wallet; omitted: wallet context (no signing) / no HITL |
| `get_strx_balance` | sTRX token balance | No | Explicit `address`: no wallet; omitted: wallet context (no signing) / no HITL |
| `check_strx_withdrawal_eligibility` | Unbonding status and withdrawal readiness | No | Explicit `address`: no wallet; omitted: wallet context (no signing) / no HITL |
| `stake_trx_to_strx` | Stake TRX to receive sTRX | **Yes** | Signing wallet + explicit HITL |
| `unstake_strx` | Unstake sTRX (starts ~14-day unbonding period) | **Yes** | Signing wallet + unbonding disclosure + explicit HITL |
| `claim_strx_rewards` | Claim staking rewards / available unstaked TRX | **Yes** | Signing wallet + explicit HITL |

## Examples

- "What is the current sTRX staking APY?"
- "Stake 1000 TRX to get sTRX."
- "Check my sTRX staking rewards."
- "Unstake all my sTRX."
