import { MCP_TOOL_OUTPUT_SCHEMA } from "./mcp_contract.mjs";

const tool = (definition) => ({
  ...definition,
  outputSchema: MCP_TOOL_OUTPUT_SCHEMA,
});

/** The complete catalog for the bundled read-only MCP server. */
export const MCP_TOOLS = [
  tool({
    name: "get_all_markets",
    description:
      "Overview of all live JustLend markets returning symbol, jToken, supplyAPY, totalSupplyAPY, borrowAPY, tvlUSD, and optional miningAPY, miningRewardPerDay, and stakingAPY. Requires JUSTLEND_API_HOST when NETWORK=nile.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  }),
  tool({
    name: "get_account_summary",
    description:
      "Get on-chain Comptroller account liquidity summary: address, liquidityUSD, shortfallUSD, isLiquidatable, and status (SAFE or AT RISK). Judge liquidation risk by isLiquidatable/status rather than shortfallUSD > 0 (small non-zero shortfalls < $0.005 format as 0.00 while isLiquidatable is true). Fails when Comptroller returns a non-zero error code. Use get_account_data_from_api for full account positions.",
    inputSchema: {
      type: "object",
      properties: {
        address: { type: "string", description: "TRON address" },
      },
      required: ["address"],
      additionalProperties: false,
    },
  }),
  tool({
    name: "get_trx_balance",
    description: "Check native TRX balance.",
    inputSchema: {
      type: "object",
      properties: {
        address: { type: "string", description: "TRON address" },
      },
      required: ["address"],
      additionalProperties: false,
    },
  }),
  tool({
    name: "get_token_balance",
    description:
      "Check a bundled TRC20 market shortcut balance (for example USDT or USDD) or native TRX for any valid TRON Base58 address (EOA wallet, smart contract, or unactivated account). Unknown symbols fail with invalid_input.",
    inputSchema: {
      type: "object",
      properties: {
        address: {
          type: "string",
          description: "Valid TRON Base58 address (EOA wallet, smart contract, or unactivated account)",
        },
        token: { type: "string", description: "Bundled token shortcut (for example TRX, USDT, or USDD)" },
      },
      required: ["address", "token"],
      additionalProperties: false,
    },
  }),
  tool({
    name: "get_dashboard",
    description: "Get JustLend protocol dashboard: total supply, total borrow, TVL, and supplier/borrower counts. Requires JUSTLEND_API_HOST when NETWORK=nile.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  }),
  tool({
    name: "get_jtoken_details",
    description: "Get detailed jToken market info: interest rate model, reserves, mining rewards, and utilization. Requires JUSTLEND_API_HOST when NETWORK=nile.",
    inputSchema: {
      type: "object",
      properties: {
        jtokenAddr: {
          type: "string",
          description: "jToken contract address (for example TXJgMdjVX5dKiQaUi9QobwNxtSQaFqccvd for jUSDT)",
        },
      },
      required: ["jtokenAddr"],
      additionalProperties: false,
    },
  }),
  tool({
    name: "get_account_data_from_api",
    description: "Get lending positions, balances, mining rewards, and health data from the JustLend account API. Requires JUSTLEND_API_HOST when NETWORK=nile.",
    inputSchema: {
      type: "object",
      properties: {
        address: { type: "string", description: "TRON address" },
      },
      required: ["address"],
      additionalProperties: false,
    },
  }),
  tool({
    name: "get_supported_markets",
    description:
      "List the 8 bundled static market shortcuts for the active NETWORK (mainnet or nile) used by balance and allowance tools.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  }),
  tool({
    name: "check_allowance",
    description: "Check whether a bundled TRC20 market shortcut has been approved for its JustLend jToken. Native TRX needs no approval.",
    inputSchema: {
      type: "object",
      properties: {
        address: { type: "string", description: "TRON address to check" },
        asset: { type: "string", description: "Bundled asset shortcut (for example USDT)" },
      },
      required: ["address", "asset"],
      additionalProperties: false,
    },
  }),
];
